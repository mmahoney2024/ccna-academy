export type ExamQuestionFormat = "MCQ_SINGLE" | "MCQ_MULTI";

export interface ExamOption {
  id: string;
  text: string;
}

/**
 * A question as delivered to the exam runner. Deliberately excludes any
 * correct-answer data — grading happens server-side via a separate GradingKey.
 */
export interface ExamQuestion {
  id: string;
  topicId: string;
  /** Top-level domain code, e.g. "3.0", used for per-domain scoring. */
  domainCode: string;
  domainTitle: string;
  format: ExamQuestionFormat;
  prompt: string;
  options: ExamOption[];
}

/**
 * Live exam state. Pure data — every transition in session.ts returns a new
 * ExamState, so it drops straight into a Zustand store or a reducer.
 */
export interface ExamState {
  questions: ExamQuestion[];
  currentIndex: number;
  /** questionId -> selected option ids (sorted). */
  responses: Record<string, string[]>;
  /** questionIds marked for review. */
  flagged: string[];
  /** epoch ms when the exam started. */
  startedAt: number;
  timeLimitMs: number;
  passThresholdPct: number;
  /** epoch ms when submitted, or null while in progress. */
  submittedAt: number | null;
}

export interface ExamSummary {
  total: number;
  answered: number;
  unanswered: number;
  flagged: number;
}
