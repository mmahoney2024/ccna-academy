import { GENERATORS } from "./generators.js";
import type { GeneratedQuestion } from "./types.js";

export * from "./types.js";
export * from "./mcq.js";
export {
  GENERATORS,
  GENERATOR_KEYS,
  SUBNET_GENERATOR_QUESTION_KEYS,
  type QuestionGenerator,
} from "./generators.js";

export function hasGenerator(generatorKey: string): boolean {
  return generatorKey in GENERATORS;
}

/**
 * Render a generated question from its generator key and seed. Deterministic:
 * the same inputs always produce the same question, options, and answer.
 */
export function renderGenerated(
  generatorKey: string,
  seed: string | number
): GeneratedQuestion {
  const generator = GENERATORS[generatorKey];
  if (!generator) throw new Error(`Unknown generator: ${generatorKey}`);
  return generator(seed);
}
