export interface GeneratedOption {
  id: string;
  text: string;
}

/**
 * A fully-rendered generated question. Produced deterministically from a
 * (generatorKey, seed) pair, so the same seed always yields the same prompt,
 * options, option ids, and correct answer — the basis for storing a seed and
 * re-grading later.
 */
export interface GeneratedQuestion {
  format: "MCQ_SINGLE";
  prompt: string;
  options: GeneratedOption[];
  correctOptionIds: string[];
  explanation: string;
}
