import type { Rng } from "../rng/index.js";
import type { GeneratedOption } from "./types.js";

/**
 * Build a single-answer multiple-choice option set from a correct answer and a
 * pool of distractors. Options are de-duplicated, capped at `max`, and shuffled
 * with the provided (seeded) Rng. Ids are assigned by post-shuffle position, so
 * re-rendering with the same seed reproduces identical ids — required for
 * grading a stored selection.
 */
export function buildMcq(
  rng: Rng,
  correct: string,
  distractors: string[],
  max = 4
): { options: GeneratedOption[]; correctOptionIds: string[] } {
  const seen = new Set<string>([correct]);
  const pool = [correct];
  for (const d of distractors) {
    if (!seen.has(d)) {
      seen.add(d);
      pool.push(d);
    }
  }

  const chosen = pool.slice(0, max);
  const shuffled = rng.shuffle(chosen);
  const options = shuffled.map((text, i) => ({ id: `opt-${i}`, text }));
  const correctOption = options.find((o) => o.text === correct);
  if (!correctOption) {
    throw new Error("Correct answer missing from option pool");
  }
  return { options, correctOptionIds: [correctOption.id] };
}
