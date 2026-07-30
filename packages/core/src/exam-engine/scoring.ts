import { DEFAULT_PASS_THRESHOLD_PCT } from "./session.js";

/**
 * Server-side answer key for one question. Kept separate from ExamQuestion so
 * correct answers never reach the exam runner.
 */
export interface GradingKey {
  questionId: string;
  domainCode: string;
  domainTitle: string;
  correctOptionIds: string[];
}

export interface GradedQuestion {
  questionId: string;
  domainCode: string;
  selectedOptionIds: string[];
  correctOptionIds: string[];
  correct: boolean;
  /** 1 when fully correct, else 0 (all-or-nothing grading). */
  scoreFraction: number;
}

export interface DomainScore {
  domainCode: string;
  domainTitle: string;
  total: number;
  correct: number;
  pct: number;
}

export interface ExamResult {
  total: number;
  correct: number;
  scorePct: number;
  passed: boolean;
  passThresholdPct: number;
  perQuestion: GradedQuestion[];
  perDomain: DomainScore[];
}

function sameSet(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every((x) => setB.has(x));
}

function round(n: number): number {
  return Math.round(n * 10) / 10;
}

/**
 * Grade an exam. Multi-select is all-or-nothing: every correct option must be
 * chosen and no incorrect ones. Percentages are correct/total.
 */
export function gradeExam(
  keys: GradingKey[],
  responses: Record<string, string[]>,
  passThresholdPct: number = DEFAULT_PASS_THRESHOLD_PCT
): ExamResult {
  const perQuestion: GradedQuestion[] = keys.map((key) => {
    const selected = responses[key.questionId] ?? [];
    const correct = sameSet(selected, key.correctOptionIds);
    return {
      questionId: key.questionId,
      domainCode: key.domainCode,
      selectedOptionIds: [...selected].sort(),
      correctOptionIds: [...key.correctOptionIds].sort(),
      correct,
      scoreFraction: correct ? 1 : 0,
    };
  });

  const domainMap = new Map<string, DomainScore>();
  for (const key of keys) {
    if (!domainMap.has(key.domainCode)) {
      domainMap.set(key.domainCode, {
        domainCode: key.domainCode,
        domainTitle: key.domainTitle,
        total: 0,
        correct: 0,
        pct: 0,
      });
    }
  }
  for (const g of perQuestion) {
    const d = domainMap.get(g.domainCode);
    if (d) {
      d.total += 1;
      d.correct += g.correct ? 1 : 0;
    }
  }
  const perDomain = [...domainMap.values()]
    .map((d) => ({ ...d, pct: d.total > 0 ? round((d.correct / d.total) * 100) : 0 }))
    .sort((a, b) => a.domainCode.localeCompare(b.domainCode));

  const total = keys.length;
  const correct = perQuestion.reduce((n, g) => n + (g.correct ? 1 : 0), 0);
  const scorePct = total > 0 ? round((correct / total) * 100) : 0;

  return {
    total,
    correct,
    scorePct,
    passed: scorePct >= passThresholdPct,
    passThresholdPct,
    perQuestion,
    perDomain,
  };
}
