import "server-only";
import type { ExamQuestion, GradingKey } from "@ccna/core/exam-engine";
import { gradeExam } from "@ccna/core/exam-engine";
import { hasGenerator } from "@ccna/core/question-engine";
import { prisma } from "@/lib/db";
import {
  domainCodeOf,
  QUESTION_SELECT,
  toExamQuestion,
  toGradingKey,
  type QuestionRow,
} from "@/lib/questions/render";
import { recordOutcomes } from "@/lib/adaptive/metrics";

const TIME_PER_QUESTION_MS = 90_000; // 90s per question
export const DEFAULT_PASS_THRESHOLD_PCT = 80;

function randomSeed(): number {
  return Math.floor(Math.random() * 2 ** 31);
}

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

async function domainTitleMap(): Promise<Map<string, string>> {
  const domains = await prisma.topic.findMany({
    where: { level: 0 },
    select: { code: true, title: true },
  });
  return new Map(domains.map((d) => [d.code, d.title]));
}

export interface StartExamInput {
  userId: string;
  count: number;
  domainCodes?: string[];
}

export interface StartedExam {
  sessionId: string;
  questions: ExamQuestion[];
  startedAt: number;
  timeLimitMs: number;
  passThresholdPct: number;
}

interface SessionConfig {
  questionIds: string[];
  seeds: Record<string, number>;
  passThresholdPct: number;
  domainCodes: string[] | null;
}

/** Select questions, create the StudySession, and return the runnable exam. */
export async function startExam(input: StartExamInput): Promise<StartedExam> {
  const { userId, count, domainCodes } = input;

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

  const chosen = shuffle(filtered).slice(0, Math.min(count, filtered.length));
  const titles = await domainTitleMap();

  const seeds: Record<string, number> = {};
  for (const row of chosen) {
    if (row.kind === "GENERATED") seeds[row.id] = randomSeed();
  }

  const questions = chosen.map((row) => toExamQuestion(row, titles, seeds[row.id]));
  const timeLimitMs = questions.length * TIME_PER_QUESTION_MS;
  const startedAt = Date.now();

  const config: SessionConfig = {
    questionIds: chosen.map((q) => q.id),
    seeds,
    passThresholdPct: DEFAULT_PASS_THRESHOLD_PCT,
    domainCodes: domainCodes ?? null,
  };

  const session = await prisma.studySession.create({
    data: {
      userId,
      mode: "EXAM",
      status: "IN_PROGRESS",
      startedAt: new Date(startedAt),
      timeLimitMs,
      totalQuestions: questions.length,
      configJson: JSON.stringify(config),
    },
    select: { id: true },
  });

  return {
    sessionId: session.id,
    questions,
    startedAt,
    timeLimitMs,
    passThresholdPct: DEFAULT_PASS_THRESHOLD_PCT,
  };
}

async function loadRowsInOrder(questionIds: string[]): Promise<QuestionRow[]> {
  const rows = (await prisma.question.findMany({
    where: { id: { in: questionIds } },
    select: QUESTION_SELECT,
  })) as QuestionRow[];
  const byId = new Map(rows.map((r) => [r.id, r]));
  return questionIds
    .map((id) => byId.get(id))
    .filter((r): r is QuestionRow => Boolean(r));
}

/** Rehydrate an in-progress exam for the runner (client-safe questions only). */
export async function getExamForRunner(
  userId: string,
  sessionId: string
): Promise<StartedExam | null> {
  const session = await prisma.studySession.findFirst({
    where: { id: sessionId, userId, mode: "EXAM" },
    select: {
      id: true,
      status: true,
      startedAt: true,
      timeLimitMs: true,
      configJson: true,
    },
  });
  if (!session || session.status !== "IN_PROGRESS" || !session.configJson) {
    return null;
  }
  const config = JSON.parse(session.configJson) as SessionConfig;
  const rows = await loadRowsInOrder(config.questionIds);
  const titles = await domainTitleMap();

  const questions = rows.map((row) =>
    toExamQuestion(row, titles, config.seeds?.[row.id])
  );

  return {
    sessionId: session.id,
    questions,
    startedAt: session.startedAt.getTime(),
    timeLimitMs: session.timeLimitMs ?? questions.length * TIME_PER_QUESTION_MS,
    passThresholdPct: config.passThresholdPct,
  };
}

export interface SubmitExamInput {
  userId: string;
  sessionId: string;
  responses: Record<string, string[]>;
}

/** Grade the exam, persist attempts, finalize the session, update mastery. */
export async function submitExam(
  input: SubmitExamInput
): Promise<{ ok: boolean; alreadyDone?: boolean }> {
  const { userId, sessionId, responses } = input;

  const session = await prisma.studySession.findFirst({
    where: { id: sessionId, userId, mode: "EXAM" },
    select: { id: true, status: true, startedAt: true, configJson: true },
  });
  if (!session || !session.configJson) return { ok: false };
  if (session.status === "COMPLETED") return { ok: true, alreadyDone: true };

  const config = JSON.parse(session.configJson) as SessionConfig;
  const rows = await loadRowsInOrder(config.questionIds);
  const titles = await domainTitleMap();

  const keys: GradingKey[] = rows.map((row) =>
    toGradingKey(row, titles, config.seeds?.[row.id])
  );
  const result = gradeExam(keys, responses, config.passThresholdPct);

  const rowById = new Map(rows.map((r) => [r.id, r]));
  const completedAt = Date.now();

  await prisma.$transaction([
    prisma.attempt.deleteMany({ where: { studySessionId: sessionId } }),
    prisma.attempt.createMany({
      data: result.perQuestion.map((g) => {
        const row = rowById.get(g.questionId);
        const seed = config.seeds?.[g.questionId];
        return {
          userId,
          questionId: g.questionId,
          studySessionId: sessionId,
          topicId: row?.topicId ?? null,
          selectedAnswerIdsJson: JSON.stringify(g.selectedOptionIds),
          isCorrect: g.correct,
          score: g.scoreFraction,
          generatorSeed:
            row?.kind === "GENERATED" && seed !== undefined ? String(seed) : null,
        };
      }),
    }),
    prisma.studySession.update({
      where: { id: sessionId },
      data: {
        status: "COMPLETED",
        completedAt: new Date(completedAt),
        durationMs: completedAt - session.startedAt.getTime(),
        correctCount: result.correct,
        totalQuestions: result.total,
        scorePct: result.scorePct,
        passed: result.passed,
      },
    }),
  ]);

  // Update per-topic mastery from this exam's outcomes.
  await recordOutcomes(
    userId,
    result.perQuestion
      .map((g) => {
        const topicId = rowById.get(g.questionId)?.topicId;
        return topicId ? { topicId, correct: g.correct } : null;
      })
      .filter((o): o is { topicId: string; correct: boolean } => o !== null)
  );

  return { ok: true };
}
