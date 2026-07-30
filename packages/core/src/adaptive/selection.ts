import type { Rng } from "../rng/index.js";
import { masteryLevel, type MasteryState } from "./mastery.js";

export interface TopicStat extends MasteryState {
  topicId: string;
}

/**
 * Selection weight for a topic: unseen topics are prioritised most, then weak
 * topics, tapering as mastery rises. Always positive so every topic keeps a
 * small chance of appearing (spaced review).
 */
export function topicWeight(stat: MasteryState | undefined): number {
  if (!stat || stat.attempts === 0) return 3;
  // 1 - mastery gives 0..1; add a floor so mastered topics still recur.
  const base = 0.25 + (1 - stat.masteryScore);
  // Extra emphasis on a current losing streak.
  return base + Math.min(stat.incorrectStreak, 3) * 0.25;
}

/** Weak topics first (seen topics only), by ascending mastery. */
export function rankWeakTopics(
  stats: TopicStat[],
  limit?: number
): TopicStat[] {
  const ranked = stats
    .filter((s) => s.attempts > 0 && masteryLevel(s) !== "mastered")
    .sort((a, b) => {
      if (a.masteryScore !== b.masteryScore) return a.masteryScore - b.masteryScore;
      return b.incorrectStreak - a.incorrectStreak;
    });
  return typeof limit === "number" ? ranked.slice(0, limit) : ranked;
}

/** One weighted draw without replacement. */
function weightedDraw<T>(rng: Rng, items: T[], weights: number[]): number {
  const total = weights.reduce((s, w) => s + w, 0);
  if (total <= 0) return rng.int(0, items.length - 1);
  let r = rng.next() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return i;
  }
  return items.length - 1;
}

/**
 * Adaptively pick `count` items (e.g. questions), weighting toward the weakest
 * topics. Sampling is without replacement and biased by each item's topic
 * weight, so weak/unseen topics appear more often without ever fully excluding
 * strong ones.
 */
export function selectAdaptive<T extends { topicId: string }>(
  rng: Rng,
  candidates: T[],
  statsByTopic: Map<string, TopicStat>,
  count: number
): T[] {
  const pool = [...candidates];
  const picked: T[] = [];
  const target = Math.min(count, pool.length);

  while (picked.length < target && pool.length > 0) {
    const weights = pool.map((item) => topicWeight(statsByTopic.get(item.topicId)));
    const idx = weightedDraw(rng, pool, weights);
    picked.push(pool[idx]);
    pool.splice(idx, 1);
  }
  return picked;
}
