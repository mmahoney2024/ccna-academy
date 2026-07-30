/**
 * Mastery model. A topic's mastery is an exponentially-weighted moving average
 * of recent correctness in [0, 1], so recent performance matters more than old
 * — a learner who was weak but is now consistently correct climbs quickly, and
 * vice versa. Framework-free and pure so the same update runs server-side and
 * in tests.
 */

export interface MasteryState {
  attempts: number;
  correct: number;
  incorrectStreak: number;
  /** 0 (weak) – 1 (mastered). */
  masteryScore: number;
}

export const NEW_MASTERY: MasteryState = {
  attempts: 0,
  correct: 0,
  incorrectStreak: 0,
  masteryScore: 0,
};

/** Weight of each new outcome in the EWMA. Higher = more reactive. */
export const MASTERY_ALPHA = 0.3;

/** Apply one graded attempt to a topic's mastery state. */
export function updateMastery(
  prev: MasteryState,
  correct: boolean
): MasteryState {
  const outcome = correct ? 1 : 0;
  // The very first attempt seeds the average outright.
  const masteryScore =
    prev.attempts === 0
      ? outcome
      : MASTERY_ALPHA * outcome + (1 - MASTERY_ALPHA) * prev.masteryScore;

  return {
    attempts: prev.attempts + 1,
    correct: prev.correct + outcome,
    incorrectStreak: correct ? 0 : prev.incorrectStreak + 1,
    masteryScore,
  };
}

export type MasteryLevel = "new" | "learning" | "proficient" | "mastered";

/** How many attempts before mastery/proficiency can be claimed. */
export const MIN_ATTEMPTS_FOR_MASTERY = 4;
export const PROFICIENT_THRESHOLD = 0.6;
export const MASTERED_THRESHOLD = 0.85;

export function masteryLevel(state: MasteryState): MasteryLevel {
  if (state.attempts === 0) return "new";
  if (
    state.masteryScore >= MASTERED_THRESHOLD &&
    state.attempts >= MIN_ATTEMPTS_FOR_MASTERY
  ) {
    return "mastered";
  }
  if (state.masteryScore >= PROFICIENT_THRESHOLD) return "proficient";
  return "learning";
}

export const MASTERY_LEVEL_LABEL: Record<MasteryLevel, string> = {
  new: "Not started",
  learning: "Learning",
  proficient: "Proficient",
  mastered: "Mastered",
};
