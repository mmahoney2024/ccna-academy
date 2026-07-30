import "server-only";
import { prisma } from "@/lib/db";
import { countMistakes } from "@/lib/practice/service";

export interface HistoryEntry {
  id: string;
  mode: string;
  startedAt: Date;
  completedAt: Date | null;
  totalQuestions: number;
  correctCount: number;
  scorePct: number;
  passed: boolean | null;
  durationMs: number | null;
}

export interface StudyHistory {
  entries: HistoryEntry[];
  mistakeCount: number;
}

const HISTORY_MODES = ["EXAM", "PRACTICE", "DAILY20", "MISTAKES"];

/** Completed exams/practice sessions, newest first, plus the count of questions
 *  the learner could revisit in a "mistakes" session. */
export async function getStudyHistory(
  userId: string,
  limit = 50
): Promise<StudyHistory> {
  const [sessions, mistakeCount] = await Promise.all([
    prisma.studySession.findMany({
      where: { userId, status: "COMPLETED", mode: { in: HISTORY_MODES } },
      orderBy: { completedAt: "desc" },
      take: limit,
      select: {
        id: true,
        mode: true,
        startedAt: true,
        completedAt: true,
        totalQuestions: true,
        correctCount: true,
        scorePct: true,
        passed: true,
        durationMs: true,
      },
    }),
    countMistakes(userId),
  ]);

  const entries: HistoryEntry[] = sessions.map((s) => ({
    id: s.id,
    mode: s.mode,
    startedAt: s.startedAt,
    completedAt: s.completedAt,
    totalQuestions: s.totalQuestions ?? 0,
    correctCount: s.correctCount ?? 0,
    scorePct: s.scorePct ?? 0,
    passed: s.passed,
    durationMs: s.durationMs,
  }));

  return { entries, mistakeCount };
}
