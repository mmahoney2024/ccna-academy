import "server-only";
import type { ExamQuestion, GradingKey } from "@ccna/core/exam-engine";
import { renderGenerated } from "@ccna/core/question-engine";

/** Domain code ("1.0") for any blueprint topic code ("1.5" -> "1.0"). */
export function domainCodeOf(topicCode: string): string {
  return `${topicCode.split(".")[0]}.0`;
}

// Shape of a question row used to build/grade delivered questions.
export interface QuestionRow {
  id: string;
  kind: string;
  format: string;
  prompt: string;
  explanation: string | null;
  generatorKey: string | null;
  topicId: string;
  topic: { code: string };
  answers: { id: string; text: string; isCorrect: boolean }[];
}

export const QUESTION_SELECT = {
  id: true,
  kind: true,
  format: true,
  prompt: true,
  explanation: true,
  generatorKey: true,
  topicId: true,
  topic: { select: { code: true } },
  answers: {
    orderBy: { order: "asc" as const },
    select: { id: true, text: true, isCorrect: true },
  },
} as const;

/** Client-safe delivered question for a row (using a seed if generated). */
export function toExamQuestion(
  row: QuestionRow,
  titles: Map<string, string>,
  seed: number | undefined
): ExamQuestion {
  const domainCode = domainCodeOf(row.topic.code);
  const base = {
    id: row.id,
    topicId: row.topicId,
    domainCode,
    domainTitle: titles.get(domainCode) ?? domainCode,
  };

  if (row.kind === "GENERATED" && row.generatorKey && seed !== undefined) {
    const rendered = renderGenerated(row.generatorKey, seed);
    return {
      ...base,
      format: rendered.format,
      prompt: rendered.prompt,
      options: rendered.options.map((o) => ({ id: o.id, text: o.text })),
    };
  }

  return {
    ...base,
    format: row.format as ExamQuestion["format"],
    prompt: row.prompt,
    options: row.answers.map((a) => ({ id: a.id, text: a.text })),
  };
}

/** Server-side grading key for a row (using a seed if generated). */
export function toGradingKey(
  row: QuestionRow,
  titles: Map<string, string>,
  seed: number | undefined
): GradingKey {
  const domainCode = domainCodeOf(row.topic.code);
  const domainTitle = titles.get(domainCode) ?? domainCode;

  if (row.kind === "GENERATED" && row.generatorKey && seed !== undefined) {
    const rendered = renderGenerated(row.generatorKey, seed);
    return {
      questionId: row.id,
      domainCode,
      domainTitle,
      correctOptionIds: rendered.correctOptionIds,
    };
  }

  return {
    questionId: row.id,
    domainCode,
    domainTitle,
    correctOptionIds: row.answers.filter((a) => a.isCorrect).map((a) => a.id),
  };
}

/** Explanation text for a row (re-rendered for generated). */
export function explanationFor(row: QuestionRow, seed: number | undefined): string | null {
  if (row.kind === "GENERATED" && row.generatorKey && seed !== undefined) {
    return renderGenerated(row.generatorKey, seed).explanation;
  }
  return row.explanation;
}
