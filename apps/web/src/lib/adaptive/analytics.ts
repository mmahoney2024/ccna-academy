import "server-only";
import {
  masteryLevel,
  rankWeakTopics,
  type MasteryLevel,
  type TopicStat,
} from "@ccna/core/adaptive";
import { prisma } from "@/lib/db";

function domainCodeOf(topicCode: string): string {
  return `${topicCode.split(".")[0]}.0`;
}

export interface DomainProgress {
  code: string;
  title: string;
  mastery: number; // 0-100
  attempts: number;
  correct: number;
}

export interface WeakTopic {
  code: string;
  title: string;
  mastery: number; // 0-100
  level: MasteryLevel;
  attempts: number;
}

export interface ProgressData {
  totalAnswered: number;
  totalCorrect: number;
  accuracy: number; // 0-100
  overallMastery: number; // 0-100
  examsTaken: number;
  bestExamPct: number;
  practiceSessions: number;
  domains: DomainProgress[];
  weakTopics: WeakTopic[];
  hasData: boolean;
}

export async function getProgress(userId: string): Promise<ProgressData> {
  const [metrics, domains, examAgg, practiceCount, totalAnswered, totalCorrect] =
    await Promise.all([
      prisma.performanceMetric.findMany({
        where: { userId },
        select: {
          topicId: true,
          attempts: true,
          correct: true,
          incorrectStreak: true,
          masteryScore: true,
          topic: { select: { code: true, title: true } },
        },
      }),
      prisma.topic.findMany({
        where: { level: 0 },
        orderBy: { order: "asc" },
        select: { code: true, title: true },
      }),
      prisma.studySession.aggregate({
        where: { userId, mode: "EXAM", status: "COMPLETED" },
        _count: true,
        _max: { scorePct: true },
      }),
      prisma.studySession.count({
        where: { userId, mode: { in: ["PRACTICE", "DAILY20", "MISTAKES"] } },
      }),
      prisma.attempt.count({ where: { userId } }),
      prisma.attempt.count({ where: { userId, isCorrect: true } }),
    ]);

  const domainTitle = new Map(domains.map((d) => [d.code, d.title]));

  // Attempts-weighted mastery, overall and per domain.
  let masteryWeightedSum = 0;
  let masteryWeight = 0;
  const perDomain = new Map<
    string,
    { attempts: number; correct: number; mSum: number; mWeight: number }
  >();
  for (const d of domains) {
    perDomain.set(d.code, { attempts: 0, correct: 0, mSum: 0, mWeight: 0 });
  }

  for (const m of metrics) {
    const code = domainCodeOf(m.topic.code);
    const row = perDomain.get(code);
    if (row) {
      row.attempts += m.attempts;
      row.correct += m.correct;
      row.mSum += m.masteryScore * m.attempts;
      row.mWeight += m.attempts;
    }
    masteryWeightedSum += m.masteryScore * m.attempts;
    masteryWeight += m.attempts;
  }

  const domainProgress: DomainProgress[] = domains.map((d) => {
    const row = perDomain.get(d.code)!;
    return {
      code: d.code,
      title: d.title,
      mastery: row.mWeight > 0 ? Math.round((row.mSum / row.mWeight) * 100) : 0,
      attempts: row.attempts,
      correct: row.correct,
    };
  });

  const stats: TopicStat[] = metrics.map((m) => ({
    topicId: m.topicId,
    attempts: m.attempts,
    correct: m.correct,
    incorrectStreak: m.incorrectStreak,
    masteryScore: m.masteryScore,
  }));
  const titleByTopicId = new Map(
    metrics.map((m) => [m.topicId, { code: m.topic.code, title: m.topic.title }])
  );
  const weakTopics: WeakTopic[] = rankWeakTopics(stats, 6).map((s) => {
    const info = titleByTopicId.get(s.topicId)!;
    return {
      code: info.code,
      title: info.title,
      mastery: Math.round(s.masteryScore * 100),
      level: masteryLevel(s),
      attempts: s.attempts,
    };
  });

  return {
    totalAnswered,
    totalCorrect,
    accuracy: totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0,
    overallMastery: masteryWeight > 0 ? Math.round((masteryWeightedSum / masteryWeight) * 100) : 0,
    examsTaken: examAgg._count,
    bestExamPct: Math.round(examAgg._max.scorePct ?? 0),
    practiceSessions: practiceCount,
    domains: domainProgress,
    weakTopics,
    hasData: totalAnswered > 0,
  };
}
