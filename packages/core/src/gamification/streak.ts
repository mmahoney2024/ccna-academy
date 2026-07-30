/**
 * Study-streak math. Pure and framework-free: given the set of local dates on
 * which the learner was active, compute the current and longest run of
 * consecutive days. A streak "survives" today until the day ends — it counts
 * as current if the most recent active day is today or yesterday.
 */

/** Normalize a Date to a UTC-less YYYY-MM-DD day key in local terms. */
export function dayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function keyToOrdinal(key: string): number {
  const [y, m, d] = key.split("-").map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
}

export interface StreakResult {
  current: number;
  longest: number;
}

/**
 * @param activeDayKeys day keys (YYYY-MM-DD) the learner was active
 * @param todayKey today's day key (caller supplies it — keeps this pure)
 */
export function computeStreak(
  activeDayKeys: string[],
  todayKey: string
): StreakResult {
  const days = [...new Set(activeDayKeys)].map(keyToOrdinal).sort((a, b) => a - b);
  if (days.length === 0) return { current: 0, longest: 0 };

  let longest = 1;
  let run = 1;
  for (let i = 1; i < days.length; i++) {
    if (days[i] === days[i - 1] + 1) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > longest) longest = run;
  }

  // Current streak: walk backward from the last active day, but only counts as
  // "current" if that last day is today or yesterday.
  const today = keyToOrdinal(todayKey);
  const last = days[days.length - 1];
  let current = 0;
  if (last === today || last === today - 1) {
    current = 1;
    for (let i = days.length - 1; i > 0; i--) {
      if (days[i] === days[i - 1] + 1) current += 1;
      else break;
    }
  }

  return { current, longest };
}
