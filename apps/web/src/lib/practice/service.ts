import "server-only";
import type { ExamQuestion } from "@ccna/core/exam-engine";
import { hasGenerator } from "@ccna/core/question-engine";
import { createRng } from "@ccna/core/rng";
import { selectAdaptive, type TopicStat } from "@ccna/core/adaptive";
import { prisma } from "@/lib/db";
import {
  domainCodeOf,
  explanationFor,
  QUESTION_SELECT,
  toExamQuestion,
  toGradingKey,
  type QuestionRow,
} from "@/lib/questions/render";
import { getTopicStats, recordOutcomes } from "@/lib/adaptive/metrics";

export type PracticeMode = "PRACTICE" | "DAILY20" | "MISTAKES";

function randomSeed(): number {
  return Math.floor(Math.random() * 2 ** 31);
}

function sameSet(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every((x) => setB.has(x));
}

async function domainTitleMap(): Promise<Map<string, string>> {
  const domains = await prisma.topic.findMany({
    where: { level: 0 },
    select: { code: true, title: true },
  });
  return new Map(domains.map((d) => [d.code, d.title]));
}

interface SessionConfig {
  questionIds: string[];
  seeds: Record<string, number>;
  domainCodes: string[] | null;
}

export interface StartPracticeInput {
  userId: string;
  count: number;
  mode: PracticeMode;
  domainCodes?: string[];
}

export interface StartedPractice {
  sessionId: string;
  mode: PracticeMode;
  questions: ExamQuestion[];
}

/** Create an adaptive practice session weighted toward the user's weak topics. */
export async function startPractice(
  input: StartPracticeInput
): Promise<StartedPractice> {
  const { userId, count, mode, domainCodes } = input;

  const pool = (await prisma.question.findMany({
    where: { isActive: true },
    select: QUESTION_SELECT,
  })) as QuestionRow[];

  const usable = pool.filter(
    (q) => q.kind !== "GENERATED" || (q.generatorKey && hasGenerator(q.generatorKey))
  );
  const filtered =
    domainCodes && domainCodes.length > 0
      ? usable.filter((q) => domainCodes.includes(domainCodeOf(q.topic.code)))
      : usable;

  const stats = await getTopicStats(userId);
  const statsByTopic = new Map<string, TopicStat>(stats.map((s) => [s.topicId, s]));

  const rng = createRng(randomSeed());
  const chosen = selectAdaptive(rng, filtered, statsByTopic, count);
  const titles = await domainTitleMap();

  const seeds: Record<string, number> = {};
  for (const row of chosen) {
    if (row.kind === "GENERATED") seeds[row.id] = randomSeed();
  }

  const questions = chosen.map((row) => toExamQuestion(row, titles, seeds[row.id]));

  const config: SessionConfig = {
    questionIds: chosen.map((q) => q.id),
    seeds,
    domainCodes: domainCodes ?? null,
  };

  const session = await prisma.studySession.create({
    data: {
      userId,
      mode,
      status: "IN_PROGRESS",
      totalQuestions: questions.length,
      configJson: JSON.stringify(config),
    },
    select: { id: true },
  });

  return { sessionId: session.id, mode, questions };
}

export interface PracticeSessionData {
  sessionId: string;
  mode: PracticeMode;
  questions: ExamQuestion[];
}

export async function getPracticeForRunner(
  userId: string,
  sessionId: string
): Promise<PracticeSessionData | null> {
  const session = await prisma.studySession.findFirst({
    where: { id: sessionId, userId, mode: { in: ["PRACTICE", "DAILY20", "MISTAKES"] } },
    select: { id: true, mode: true, status: true, configJson: true },
  });
  if (!session || !session.configJson) return null;

  const config = JSON.parse(session.configJson) as SessionConfig;
  const rows = await prisma.question.findMany({
    where: { id: { in: config.questionIds } },
    select: QUESTION_SELECT,
  });
  const byId = new Map((rows as QuestionRow[]).map((r) => [r.id, r]));
  const ordered = config.questionIds
    .map((id) => byId.get(id))
    .filter((r): r is QuestionRow => Boolean(r));
  const titles = await domainTitleMap();

  return {
    sessionId: session.id,
    mode: session.mode as PracticeMode,
    questions: ordered.map((row) => toExamQuestion(row, titles, config.seeds?.[row.id])),
  };
}

export interface AnswerResult {
  correct: boolean;
  correctOptionIds: string[];
  explanation: string | null;
}

/** Grade a single practice question, record the attempt + mastery once. */
export async function answerPractice(input: {
  userId: string;
  sessionId: string;
  questionId: string;
  selectedIds: string[];
}): Promise<AnswerResult | null> {
  const { userId, sessionId, questionId, selectedIds } = input;

  const session = await prisma.studySession.findFirst({
    where: { id: sessionId, userId, mode: { in: ["PRACTICE", "DAILY20", "MISTAKES"] } },
    select: { id: true, configJson: true },
  });
  if (!session || !session.configJson) return null;

  const config = JSON.parse(session.configJson) as SessionConfig;
  if (!config.questionIds.includes(questionId)) return null;

  const row = (await prisma.question.findUnique({
    where: { id: questionId },
    select: QUESTION_SELECT,
  })) as QuestionRow | null;
  if (!row) return null;

  const seed = config.seeds?.[questionId];
  const key = toGradingKey(row, new Map(), seed);
  const explanation = explanationFor(row, seed);
  const correct = sameSet(selectedIds, key.correctOptionIds);

  const existing = await prisma.attempt.findFirst({
    where: { studySessionId: sessionId, questionId },
    select: { id: true, isCorrect: true },
  });

  if (existing) {
    // Idempotent: don't double-count mastery on a repeat submit.
    return {
      correct: existing.isCorrect,
      correctOptionIds: key.correctOptionIds,
      explanation,
    };
  }

  await prisma.attempt.create({
    data: {
      userId,
      questionId,
      studySessionId: sessionId,
      topicId: row.topicId,
      selectedAnswerIdsJson: JSON.stringify([...selectedIds].sort()),
      isCorrect: correct,
      score: correct ? 1 : 0,
      generatorSeed:
        row.kind === "GENERATED" && seed !== undefined ? String(seed) : null,
    },
  });

  await recordOutcomes(userId, [{ topicId: row.topicId, correct }]);

  // Finalize the session once every question has an attempt.
  const answered = await prisma.attempt.count({
    where: { studySessionId: sessionId },
  });
  if (answered >= config.questionIds.length) {
    const correctCount = await prisma.attempt.count({
      where: { studySessionId: sessionId, isCorrect: true },
    });
    await prisma.studySession.update({
      where: { id: sessionId },
      data: {
        status: "COMPLETED",
        completedAt: new Date(),
        correctCount,
        scorePct: Math.round((correctCount / config.questionIds.length) * 100),
      },
    });
  }

  return { correct, correctOptionIds: key.correctOptionIds, explanation };
}

/**
 * Question ids whose most recent attempt was incorrect (newest first), each with
 * the generator seed from that attempt so generated questions can be re-created
 * as the exact instance the learner missed.
 */
async function latestIncorrect(
  userId: string
): Promise<{ questionId: string; seed: number | null }[]> {
  const attempts = await prisma.attempt.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: { questionId: true, isCorrect: true, generatorSeed: true },
  });
  const seen = new Set<string>();
  const missed: { questionId: string; seed: number | null }[] = [];
  for (const a of attempts) {
    if (seen.has(a.questionId)) continue;
    seen.add(a.questionId);
    if (!a.isCorrect) {
      missed.push({
        questionId: a.questionId,
        seed: a.generatorSeed ? Number(a.generatorSeed) : null,
      });
    }
  }
  return missed;
}

/** How many questions the learner would review in a "mistakes" session. */
export async function countMistakes(userId: string): Promise<number> {
  return (await latestIncorrect(userId)).length;
}

/** Build a practice session from the questions the learner most recently got
 *  wrong. Returns null if there are none. */
export async function startMistakesPractice(
  userId: string,
  limit = 20
): Promise<StartedPractice | null> {
  const missed = await latestIncorrect(userId);
  if (missed.length === 0) return null;

  const rows = (await prisma.question.findMany({
    where: { id: { in: missed.map((m) => m.questionId) }, isActive: true },
    select: QUESTION_SELECT,
  })) as QuestionRow[];
  const byId = new Map(
    rows
      .filter((q) => q.kind !== "GENERATED" || (q.generatorKey && hasGenerator(q.generatorKey)))
      .map((r) => [r.id, r])
  );

  // Preserve newest-missed order, cap at limit.
  const chosen = missed
    .map((m) => byId.get(m.questionId))
    .filter((r): r is QuestionRow => Boolean(r))
    .slice(0, limit);
  if (chosen.length === 0) return null;

  const seedByQuestion = new Map(missed.map((m) => [m.questionId, m.seed]));
  const titles = await domainTitleMap();
  const seeds: Record<string, number> = {};
  for (const row of chosen) {
    if (row.kind === "GENERATED") {
      seeds[row.id] = seedByQuestion.get(row.id) ?? randomSeed();
    }
  }

  const questions = chosen.map((row) => toExamQuestion(row, titles, seeds[row.id]));
  const config: SessionConfig = {
    questionIds: chosen.map((q) => q.id),
    seeds,
    domainCodes: null,
  };

  const session = await prisma.studySession.create({
    data: {
      userId,
      mode: "MISTAKES",
      status: "IN_PROGRESS",
      totalQuestions: questions.length,
      configJson: JSON.stringify(config),
    },
    select: { id: true },
  });

  return { sessionId: session.id, mode: "MISTAKES", questions };
}
