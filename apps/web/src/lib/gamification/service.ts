import "server-only";
import {
  computeStreak,
  dayKey,
  evaluateAchievements,
  type EvaluatedAchievement,
  type GamificationStats,
  type StreakResult,
} from "@ccna/core/gamification";
import { prisma } from "@/lib/db";

/** Distinct local day keys on which the user answered a question or reviewed a
 *  flashcard — the raw material for the study streak. */
async function activityDayKeys(userId: string): Promise<string[]> {
  const [attempts, cards] = await Promise.all([
    prisma.attempt.findMany({ where: { userId }, select: { createdAt: true } }),
    prisma.flashcard.findMany({
      where: { userId, lastReviewedAt: { not: null } },
      select: { lastReviewedAt: true },
    }),
  ]);
  const keys = new Set<string>();
  for (const a of attempts) keys.add(dayKey(a.createdAt));
  for (const c of cards) if (c.lastReviewedAt) keys.add(dayKey(c.lastReviewedAt));
  return [...keys];
}

export async function getStreak(userId: string): Promise<StreakResult> {
  const keys = await activityDayKeys(userId);
  return computeStreak(keys, dayKey(new Date()));
}

async function gatherStats(
  userId: string,
  currentStreak: number
): Promise<GamificationStats> {
  const [questionsAnswered, examAgg, examsPassed, cardsReviewed] =
    await Promise.all([
      prisma.attempt.count({ where: { userId } }),
      prisma.studySession.aggregate({
        where: { userId, mode: "EXAM", status: "COMPLETED" },
        _count: true,
        _max: { scorePct: true },
      }),
      prisma.studySession.count({
        where: { userId, mode: "EXAM", status: "COMPLETED", passed: true },
      }),
      prisma.flashcard.count({
        where: { userId, lastReviewedAt: { not: null } },
      }),
    ]);

  return {
    questionsAnswered,
    examsTaken: examAgg._count,
    examsPassed,
    bestExamPct: Math.round(examAgg._max.scorePct ?? 0),
    cardsReviewed,
    currentStreak,
  };
}

export interface GamificationData {
  streak: StreakResult;
  achievements: EvaluatedAchievement[];
  earnedCount: number;
}

/** Evaluate achievements against current stats, persist earned state, and
 *  return the result (with the streak) for display. */
export async function getGamification(userId: string): Promise<GamificationData> {
  const streak = await getStreak(userId);
  const stats = await gatherStats(userId, streak.current);
  const achievements = evaluateAchievements(stats);

  // Persist: keep the original earnedAt for already-earned achievements.
  const existing = await prisma.achievement.findMany({
    where: { userId },
    select: { key: true, earnedAt: true },
  });
  const earnedAtByKey = new Map(existing.map((e) => [e.key, e.earnedAt]));
  const now = new Date();

  await prisma.$transaction(
    achievements.map((a) =>
      prisma.achievement.upsert({
        where: { userId_key: { userId, key: a.key } },
        create: {
          userId,
          key: a.key,
          title: a.title,
          description: a.description,
          progress: a.progress,
          target: a.target,
          earnedAt: a.earned ? now : null,
        },
        update: {
          title: a.title,
          description: a.description,
          progress: a.progress,
          target: a.target,
          earnedAt: a.earned ? (earnedAtByKey.get(a.key) ?? now) : null,
        },
      })
    )
  );

  return {
    streak,
    achievements,
    earnedCount: achievements.filter((a) => a.earned).length,
  };
}
