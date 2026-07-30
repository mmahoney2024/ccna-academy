import { describe, expect, it } from "vitest";
import { createRng } from "../rng/index.js";
import {
  masteryLevel,
  NEW_MASTERY,
  updateMastery,
  type MasteryState,
} from "./mastery.js";
import {
  rankWeakTopics,
  selectAdaptive,
  topicWeight,
  type TopicStat,
} from "./selection.js";

function replay(outcomes: boolean[]): MasteryState {
  return outcomes.reduce((s, o) => updateMastery(s, o), NEW_MASTERY);
}

describe("mastery model", () => {
  it("seeds from the first attempt", () => {
    expect(updateMastery(NEW_MASTERY, true).masteryScore).toBe(1);
    expect(updateMastery(NEW_MASTERY, false).masteryScore).toBe(0);
  });

  it("rises with correct answers and falls with wrong ones", () => {
    const strong = replay([true, true, true, true]);
    const weak = replay([false, false, false, false]);
    expect(strong.masteryScore).toBeGreaterThan(0.8);
    expect(weak.masteryScore).toBeLessThan(0.2);
    expect(strong.correct).toBe(4);
    expect(weak.correct).toBe(0);
  });

  it("tracks the incorrect streak", () => {
    expect(replay([true, false, false]).incorrectStreak).toBe(2);
    expect(replay([false, false, true]).incorrectStreak).toBe(0);
  });

  it("assigns levels by score and attempts", () => {
    expect(masteryLevel(NEW_MASTERY)).toBe("new");
    expect(masteryLevel(replay([true, true, true, true, true]))).toBe("mastered");
    expect(masteryLevel(replay([true]))).not.toBe("mastered"); // too few attempts
    expect(masteryLevel(replay([false, false, false]))).toBe("learning");
  });
});

describe("adaptive selection", () => {
  it("weights unseen highest, then weak topics", () => {
    const unseen = topicWeight(undefined);
    const weak = topicWeight(replay([false, false]));
    const strong = topicWeight(replay([true, true, true, true]));
    expect(unseen).toBeGreaterThan(weak);
    expect(weak).toBeGreaterThan(strong);
  });

  it("ranks weak topics first and excludes mastered", () => {
    const stats: TopicStat[] = [
      { topicId: "strong", ...replay([true, true, true, true, true]) },
      { topicId: "weak", ...replay([false, false, true]) },
      { topicId: "mid", ...replay([true, false, true, false]) },
    ];
    const ranked = rankWeakTopics(stats);
    expect(ranked[0].topicId).toBe("weak");
    expect(ranked.some((r) => r.topicId === "strong")).toBe(false);
  });

  it("biases selection toward weak topics over many draws", () => {
    const candidates = [
      ...Array.from({ length: 10 }, (_, i) => ({ id: `w${i}`, topicId: "weak" })),
      ...Array.from({ length: 10 }, (_, i) => ({ id: `s${i}`, topicId: "strong" })),
    ];
    const stats = new Map<string, TopicStat>([
      ["weak", { topicId: "weak", ...replay([false, false, false]) }],
      ["strong", { topicId: "strong", ...replay([true, true, true, true]) }],
    ]);

    let weakPicks = 0;
    const trials = 200;
    for (let t = 0; t < trials; t++) {
      const rng = createRng(`trial-${t}`);
      const picked = selectAdaptive(rng, candidates, stats, 5);
      weakPicks += picked.filter((p) => p.topicId === "weak").length;
    }
    const weakShare = weakPicks / (trials * 5);
    expect(weakShare).toBeGreaterThan(0.5); // weak favoured over 50/50
  });

  it("never returns more than requested or available, without replacement", () => {
    const candidates = [
      { id: "a", topicId: "t" },
      { id: "b", topicId: "t" },
    ];
    const picked = selectAdaptive(createRng(1), candidates, new Map(), 5);
    expect(picked).toHaveLength(2);
    expect(new Set(picked.map((p) => p.id)).size).toBe(2);
  });
});
