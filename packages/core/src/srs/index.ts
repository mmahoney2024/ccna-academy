/**
 * Spaced repetition — an SM-2 variant. Given a card's prior scheduling state
 * and the learner's self-rating, it produces the next state and interval.
 * Framework-free and pure so it runs server-side and in tests, and so the UI
 * can preview each button's interval by calling it speculatively.
 */

export type Rating = "again" | "hard" | "good" | "easy";
export const RATINGS: Rating[] = ["again", "hard", "good", "easy"];

export interface CardState {
  /** Ease multiplier, floored at 1.3. */
  easeFactor: number;
  /** Days until the card is next due. */
  intervalDays: number;
  /** Consecutive successful reviews (reset to 0 on "again"). */
  repetitions: number;
  /** Times the card has been forgotten. */
  lapses: number;
}

export const NEW_CARD: CardState = {
  easeFactor: 2.5,
  intervalDays: 0,
  repetitions: 0,
  lapses: 0,
};

export const MIN_EASE = 1.3;
const EASE_DELTA: Record<Rating, number> = {
  again: -0.2,
  hard: -0.15,
  good: 0,
  easy: 0.15,
};

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function clampEase(ease: number): number {
  return round2(Math.max(MIN_EASE, ease));
}

/** Apply a review rating to a card, returning its new scheduling state. */
export function reviewCard(prev: CardState, rating: Rating): CardState {
  const easeFactor = clampEase(prev.easeFactor + EASE_DELTA[rating]);

  if (rating === "again") {
    return {
      easeFactor,
      intervalDays: 1,
      repetitions: 0,
      lapses: prev.lapses + 1,
    };
  }

  const repetitions = prev.repetitions + 1;
  let intervalDays: number;

  if (repetitions === 1) {
    intervalDays = rating === "easy" ? 3 : 1;
  } else if (repetitions === 2) {
    intervalDays = rating === "hard" ? 4 : 6;
  } else {
    const factor = rating === "hard" ? 1.2 : easeFactor;
    intervalDays = Math.max(
      prev.intervalDays + 1,
      Math.round(prev.intervalDays * factor)
    );
    if (rating === "easy") intervalDays = Math.round(intervalDays * 1.3);
  }

  return { easeFactor, intervalDays, repetitions, lapses: prev.lapses };
}

/** Preview the interval a rating would produce, without mutating state. */
export function previewIntervalDays(prev: CardState, rating: Rating): number {
  return reviewCard(prev, rating).intervalDays;
}

export type CardStatus = "NEW" | "LEARNING" | "REVIEW";

export function cardStatus(state: CardState): CardStatus {
  if (state.repetitions === 0 && state.lapses === 0) return "NEW";
  if (state.repetitions < 2) return "LEARNING";
  return "REVIEW";
}

/** Due date for a card reviewed at `from`, given its new interval. */
export function dueDate(intervalDays: number, from: Date): Date {
  return new Date(from.getTime() + intervalDays * 24 * 60 * 60 * 1000);
}

/** Human label for an interval in days (e.g. "10m", "1d", "3wk", "2mo"). */
export function formatInterval(days: number): string {
  if (days < 1) return "<1d";
  if (days < 7) return `${days}d`;
  if (days < 30) return `${Math.round(days / 7)}wk`;
  if (days < 365) return `${Math.round(days / 30)}mo`;
  return `${(days / 365).toFixed(1)}yr`;
}
