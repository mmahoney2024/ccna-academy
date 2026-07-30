import type {
  ExamQuestion,
  ExamState,
  ExamSummary,
} from "./types.js";

export interface CreateExamInput {
  questions: ExamQuestion[];
  startedAt: number;
  timeLimitMs: number;
  passThresholdPct?: number;
}

export const DEFAULT_PASS_THRESHOLD_PCT = 80;

export function createExamState(input: CreateExamInput): ExamState {
  return {
    questions: input.questions,
    currentIndex: 0,
    responses: {},
    flagged: [],
    startedAt: input.startedAt,
    timeLimitMs: input.timeLimitMs,
    passThresholdPct: input.passThresholdPct ?? DEFAULT_PASS_THRESHOLD_PCT,
    submittedAt: null,
  };
}

function questionById(
  state: ExamState,
  questionId: string
): ExamQuestion | undefined {
  return state.questions.find((q) => q.id === questionId);
}

/** Replace the full selection for a question (used for programmatic sets). */
export function setResponse(
  state: ExamState,
  questionId: string,
  optionIds: string[]
): ExamState {
  const question = questionById(state, questionId);
  if (!question) return state;

  const valid = optionIds.filter((id) =>
    question.options.some((o) => o.id === id)
  );
  const next =
    question.format === "MCQ_SINGLE" ? valid.slice(0, 1) : [...new Set(valid)];

  const responses = { ...state.responses };
  if (next.length === 0) delete responses[questionId];
  else responses[questionId] = [...next].sort();
  return { ...state, responses };
}

/**
 * Toggle one option. For single-select this selects the option (or clears it if
 * it was already the sole selection). For multi-select it adds/removes it.
 */
export function toggleOption(
  state: ExamState,
  questionId: string,
  optionId: string
): ExamState {
  const question = questionById(state, questionId);
  if (!question || !question.options.some((o) => o.id === optionId)) {
    return state;
  }
  const current = state.responses[questionId] ?? [];

  if (question.format === "MCQ_SINGLE") {
    const next = current.includes(optionId) ? [] : [optionId];
    return setResponse(state, questionId, next);
  }

  const next = current.includes(optionId)
    ? current.filter((id) => id !== optionId)
    : [...current, optionId];
  return setResponse(state, questionId, next);
}

export function isAnswered(state: ExamState, questionId: string): boolean {
  return (state.responses[questionId]?.length ?? 0) > 0;
}

export function toggleFlag(state: ExamState, questionId: string): ExamState {
  if (!questionById(state, questionId)) return state;
  const flagged = state.flagged.includes(questionId)
    ? state.flagged.filter((id) => id !== questionId)
    : [...state.flagged, questionId];
  return { ...state, flagged };
}

export function isFlagged(state: ExamState, questionId: string): boolean {
  return state.flagged.includes(questionId);
}

export function goTo(state: ExamState, index: number): ExamState {
  if (index < 0 || index >= state.questions.length || index === state.currentIndex) {
    return state;
  }
  return { ...state, currentIndex: index };
}

export function next(state: ExamState): ExamState {
  return goTo(state, state.currentIndex + 1);
}

export function prev(state: ExamState): ExamState {
  return goTo(state, state.currentIndex - 1);
}

export function summary(state: ExamState): ExamSummary {
  const total = state.questions.length;
  const answered = state.questions.reduce(
    (n, q) => n + (isAnswered(state, q.id) ? 1 : 0),
    0
  );
  return {
    total,
    answered,
    unanswered: total - answered,
    flagged: state.flagged.length,
  };
}

/** Milliseconds remaining, clamped at 0. */
export function remainingMs(state: ExamState, now: number): number {
  return Math.max(0, state.startedAt + state.timeLimitMs - now);
}

export function isExpired(state: ExamState, now: number): boolean {
  return remainingMs(state, now) <= 0;
}

export function markSubmitted(state: ExamState, at: number): ExamState {
  return { ...state, submittedAt: at };
}
