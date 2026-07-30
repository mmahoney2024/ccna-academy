import { describe, expect, it } from "vitest";
import {
  cardStatus,
  formatInterval,
  MIN_EASE,
  NEW_CARD,
  previewIntervalDays,
  reviewCard,
  type CardState,
} from "./index.js";

describe("SM-2 scheduler", () => {
  it("graduates a new card through good reviews", () => {
    let s = NEW_CARD;
    s = reviewCard(s, "good");
    expect(s.intervalDays).toBe(1);
    expect(s.repetitions).toBe(1);
    s = reviewCard(s, "good");
    expect(s.intervalDays).toBe(6);
    expect(s.repetitions).toBe(2);
    s = reviewCard(s, "good");
    expect(s.intervalDays).toBe(Math.round(6 * s.easeFactor));
    expect(s.repetitions).toBe(3);
  });

  it("resets and records a lapse on 'again'", () => {
    let s: CardState = { easeFactor: 2.5, intervalDays: 40, repetitions: 5, lapses: 0 };
    s = reviewCard(s, "again");
    expect(s.repetitions).toBe(0);
    expect(s.intervalDays).toBe(1);
    expect(s.lapses).toBe(1);
    expect(s.easeFactor).toBeCloseTo(2.3, 5);
  });

  it("floors ease at the minimum", () => {
    let s: CardState = { ...NEW_CARD, easeFactor: 1.35 };
    s = reviewCard(s, "again"); // -0.2 would drop below 1.3
    expect(s.easeFactor).toBe(MIN_EASE);
  });

  it("orders intervals again < hard < good < easy on a mature card", () => {
    const mature: CardState = { easeFactor: 2.5, intervalDays: 20, repetitions: 4, lapses: 0 };
    const again = previewIntervalDays(mature, "again");
    const hard = previewIntervalDays(mature, "hard");
    const good = previewIntervalDays(mature, "good");
    const easy = previewIntervalDays(mature, "easy");
    expect(again).toBeLessThan(hard);
    expect(hard).toBeLessThan(good);
    expect(good).toBeLessThan(easy);
  });

  it("preview matches the applied review", () => {
    const s: CardState = { easeFactor: 2.3, intervalDays: 10, repetitions: 3, lapses: 1 };
    for (const r of ["again", "hard", "good", "easy"] as const) {
      expect(previewIntervalDays(s, r)).toBe(reviewCard(s, r).intervalDays);
    }
  });

  it("classifies status", () => {
    expect(cardStatus(NEW_CARD)).toBe("NEW");
    expect(cardStatus(reviewCard(NEW_CARD, "good"))).toBe("LEARNING");
    let s = reviewCard(NEW_CARD, "good");
    s = reviewCard(s, "good");
    s = reviewCard(s, "good");
    expect(cardStatus(s)).toBe("REVIEW");
  });

  it("formats intervals", () => {
    expect(formatInterval(1)).toBe("1d");
    expect(formatInterval(10)).toBe("1wk");
    expect(formatInterval(45)).toBe("2mo");
    expect(formatInterval(400)).toBe("1.1yr");
  });
});
