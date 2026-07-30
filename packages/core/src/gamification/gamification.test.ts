import { describe, expect, it } from "vitest";
import { computeStreak, dayKey } from "./streak.js";
import { evaluateAchievements, type GamificationStats } from "./achievements.js";

describe("study streak", () => {
  it("returns zero for no activity", () => {
    expect(computeStreak([], "2026-07-30")).toEqual({ current: 0, longest: 0 });
  });

  it("counts a consecutive run ending today", () => {
    const r = computeStreak(
      ["2026-07-28", "2026-07-29", "2026-07-30"],
      "2026-07-30"
    );
    expect(r.current).toBe(3);
    expect(r.longest).toBe(3);
  });

  it("keeps the streak current if the last active day was yesterday", () => {
    const r = computeStreak(["2026-07-28", "2026-07-29"], "2026-07-30");
    expect(r.current).toBe(2);
  });

  it("drops the current streak when a day was missed", () => {
    const r = computeStreak(["2026-07-25", "2026-07-26"], "2026-07-30");
    expect(r.current).toBe(0);
    expect(r.longest).toBe(2);
  });

  it("finds the longest run across gaps and dedupes days", () => {
    const r = computeStreak(
      ["2026-07-01", "2026-07-02", "2026-07-02", "2026-07-10", "2026-07-11", "2026-07-12"],
      "2026-07-30"
    );
    expect(r.longest).toBe(3);
    expect(r.current).toBe(0);
  });

  it("formats day keys", () => {
    expect(dayKey(new Date(2026, 6, 5))).toBe("2026-07-05");
  });
});

describe("achievements", () => {
  const base: GamificationStats = {
    questionsAnswered: 0,
    examsTaken: 0,
    examsPassed: 0,
    bestExamPct: 0,
    cardsReviewed: 0,
    currentStreak: 0,
  };

  it("nothing earned with empty stats", () => {
    const evaluated = evaluateAchievements(base);
    expect(evaluated.every((a) => !a.earned)).toBe(true);
    expect(evaluated.every((a) => a.progress === 0)).toBe(true);
  });

  it("earns and caps progress at the target", () => {
    const evaluated = evaluateAchievements({
      ...base,
      questionsAnswered: 250,
      examsTaken: 2,
      examsPassed: 1,
      bestExamPct: 95,
      currentStreak: 4,
      cardsReviewed: 10,
    });
    const by = new Map(evaluated.map((a) => [a.key, a]));
    expect(by.get("first-question")?.earned).toBe(true);
    expect(by.get("hundred-questions")?.earned).toBe(true);
    expect(by.get("hundred-questions")?.progress).toBe(100); // capped
    expect(by.get("exam-passer")?.earned).toBe(true);
    expect(by.get("sharpshooter")?.earned).toBe(true);
    expect(by.get("streak-3")?.earned).toBe(true);
    expect(by.get("streak-7")?.earned).toBe(false);
    expect(by.get("streak-7")?.progress).toBe(4);
    expect(by.get("card-reviewer")?.earned).toBe(false);
  });
});
