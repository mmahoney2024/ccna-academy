import "server-only";
import type { ExamQuestion, GradingKey } from "@ccna/core/exam-engine";
import { gradeExam } from "@ccna/core/exam-engine";
import { prisma } from "@/lib/db";

const TIME_PER_QUESTION_MS = 90_000; // 90s per question
export const DEFAULT_PASS_THRESHOLD_PCT = 80;

/** Domain code ("1.0") for any blueprint topic code ("1.5" -> "1.0"). */
function domainCodeOf(topicCode: string): string {
  return `${topicCode.split(".")[0]}.0`;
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

/** Select questions, create the StudySession, and return the runnable exam. */
export async function startExam(input: StartExamInput): Promise<StartedExam> {
  const { userId, count, domainCodes } = input;

  const pool = await prisma.question.findMany({
    where: { isActive: true, kind: "AUTHORED" },
    select: {
      id: true,
      format: true,
      prompt: true,
      topicId: true,
      topic: { select: { code: true } },
      answers: {
        orderBy: { order: "asc" },
        select: { id: true, text: true },
      },
    },
  });

  const filtered = domainCodes && domainCodes.length > 0
    ? pool.filter((q) => domainCodes.includes(domainCodeOf(q.topic.code)))
    : pool;

  const chosen = shuffle(filtered).slice(0, Math.min(count, filtered.length));
  const titles = await domainTitleMap();

  const questions: ExamQuestion[] = chosen.map((q) => {
    const domainCode = domainCodeOf(q.topic.code);
    return {
      id: q.id,
      topicId: q.topicId,
      domainCode,
      domainTitle: titles.get(domainCode) ?? domainCode,
      format: q.format as ExamQuestion["format"],
      prompt: q.prompt,
      options: q.answers.map((a) => ({ id: a.id, text: a.text })),
    };
  });

  const timeLimitMs = questions.length * TIME_PER_QUESTION_MS;
  const startedAt = Date.now();

  const session = await prisma.studySession.create({
    data: {
      userId,
      mode: "EXAM",
      status: "IN_PROGRESS",
      startedAt: new Date(startedAt),
      timeLimitMs,
      totalQuestions: questions.length,
      configJson: JSON.stringify({
        questionIds: questions.map((q) => q.id),
        passThresholdPct: DEFAULT_PASS_THRESHOLD_PCT,
        domainCodes: domainCodes ?? null,
      }),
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

interface SessionConfig {
  questionIds: string[];
  passThresholdPct: number;
  domainCodes: string[] | null;
}

async function loadSessionQuestions(questionIds: string[]) {
  const rows = await prisma.question.findMany({
    where: { id: { in: questionIds } },
    select: {
      id: true,
      format: true,
      prompt: true,
      topicId: true,
      topic: { select: { code: true } },
      answers: {
        orderBy: { order: "asc" },
        select: { id: true, text: true, isCorrect: true },
      },
    },
  });
  // Preserve the stored order.
  const byId = new Map(rows.map((r) => [r.id, r]));
  return questionIds.map((id) => byId.get(id)).filter(Boolean) as typeof rows;
}

/** Rehydrate an in-progress exam for the runner (client-safe questions only). */
export async function getExamForRunner(
  userId: string,
  sessionId: string
): Promise<StartedExam | null> {
  const session = await prisma.studySession.findFirst({
    where: { id: sessionId, userId, mode: "EXAM" },
    select: { id: true, status: true, startedAt: true, timeLimitMs: true, configJson: true },
  });
  if (!session || session.status !== "IN_PROGRESS" || !session.configJson) {
    return null;
  }
  const config = JSON.parse(session.configJson) as SessionConfig;
  const rows = await loadSessionQuestions(config.questionIds);
  const titles = await domainTitleMap();

  const questions: ExamQuestion[] = rows.map((q) => {
    const domainCode = domainCodeOf(q.topic.code);
    return {
      id: q.id,
      topicId: q.topicId,
      domainCode,
      domainTitle: titles.get(domainCode) ?? domainCode,
      format: q.format as ExamQuestion["format"],
      prompt: q.prompt,
      options: q.answers.map((a) => ({ id: a.id, text: a.text })),
    };
  });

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

/** Grade the exam, persist attempts, finalize the session. Idempotent-safe:
 *  refuses to re-grade a completed session. */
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
  const rows = await loadSessionQuestions(config.questionIds);
  const titles = await domainTitleMap();

  const keys: GradingKey[] = rows.map((q) => {
    const domainCode = domainCodeOf(q.topic.code);
    return {
      questionId: q.id,
      domainCode,
      domainTitle: titles.get(domainCode) ?? domainCode,
      correctOptionIds: q.answers.filter((a) => a.isCorrect).map((a) => a.id),
    };
  });

  const result = gradeExam(keys, responses, config.passThresholdPct);
  const topicByQuestion = new Map(rows.map((r) => [r.id, r.topicId]));
  const completedAt = Date.now();

  await prisma.$transaction([
    prisma.attempt.deleteMany({ where: { studySessionId: sessionId } }),
    prisma.attempt.createMany({
      data: result.perQuestion.map((g) => ({
        userId,
        questionId: g.questionId,
        studySessionId: sessionId,
        topicId: topicByQuestion.get(g.questionId) ?? null,
        selectedAnswerIdsJson: JSON.stringify(g.selectedOptionIds),
        isCorrect: g.correct,
        score: g.scoreFraction,
      })),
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

  return { ok: true };
}
