import "server-only";
import { NEW_MASTERY, updateMastery, type TopicStat } from "@ccna/core/adaptive";
import { prisma } from "@/lib/db";

export interface Outcome {
  topicId: string;
  correct: boolean;
}

/**
 * Apply a batch of graded outcomes to PerformanceMetric. Outcomes are folded in
 * order (per topic), so a mastery streak within one exam is reflected. One
 * upsert per affected topic.
 */
export async function recordOutcomes(
  userId: string,
  outcomes: Outcome[]
): Promise<void> {
  if (outcomes.length === 0) return;

  const topicIds = [...new Set(outcomes.map((o) => o.topicId))];
  const existing = await prisma.performanceMetric.findMany({
    where: { userId, topicId: { in: topicIds } },
    select: {
      topicId: true,
      attempts: true,
      correct: true,
      incorrectStreak: true,
      masteryScore: true,
    },
  });

  const state = new Map(
    existing.map((m) => [
      m.topicId,
      {
        attempts: m.attempts,
        correct: m.correct,
        incorrectStreak: m.incorrectStreak,
        masteryScore: m.masteryScore,
      },
    ])
  );

  for (const o of outcomes) {
    const prev = state.get(o.topicId) ?? NEW_MASTERY;
    state.set(o.topicId, updateMastery(prev, o.correct));
  }

  const now = new Date();
  await prisma.$transaction(
    [...state].map(([topicId, s]) =>
      prisma.performanceMetric.upsert({
        where: { userId_topicId: { userId, topicId } },
        create: {
          userId,
          topicId,
          attempts: s.attempts,
          correct: s.correct,
          incorrectStreak: s.incorrectStreak,
          masteryScore: s.masteryScore,
          lastAttemptAt: now,
        },
        update: {
          attempts: s.attempts,
          correct: s.correct,
          incorrectStreak: s.incorrectStreak,
          masteryScore: s.masteryScore,
          lastAttemptAt: now,
        },
      })
    )
  );
}

/** Per-topic mastery stats for adaptive selection. */
export async function getTopicStats(userId: string): Promise<TopicStat[]> {
  const metrics = await prisma.performanceMetric.findMany({
    where: { userId },
    select: {
      topicId: true,
      attempts: true,
      correct: true,
      incorrectStreak: true,
      masteryScore: true,
    },
  });
  return metrics.map((m) => ({ ...m }));
}
