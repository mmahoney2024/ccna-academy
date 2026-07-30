"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import type { ExamQuestion } from "@ccna/core/exam-engine";
import { Card } from "@/components/ui";

const LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H"];

interface AnswerResult {
  correct: boolean;
  correctOptionIds: string[];
  explanation: string | null;
}

export interface PracticeData {
  sessionId: string;
  mode: "PRACTICE" | "DAILY20" | "MISTAKES";
  questions: ExamQuestion[];
}

export function PracticeRunner({ data }: { data: PracticeData }) {
  const { sessionId, mode, questions } = data;
  const isMistakes = mode === "MISTAKES";
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [result, setResult] = useState<AnswerResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const question = questions[index];
  const isMulti = question?.format === "MCQ_MULTI";
  const revealed = result !== null;
  const isLast = index === questions.length - 1;

  function toggle(optionId: string) {
    if (revealed) return;
    setSelected((prev) => {
      if (!isMulti) return [optionId];
      return prev.includes(optionId)
        ? prev.filter((id) => id !== optionId)
        : [...prev, optionId];
    });
  }

  async function check() {
    if (selected.length === 0 || revealed || submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/practice/${sessionId}/answer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionId: question.id, selectedIds: selected }),
      });
      const data = (await res.json()) as AnswerResult;
      setResult(data);
      if (data.correct) setCorrectCount((c) => c + 1);
    } finally {
      setSubmitting(false);
    }
  }

  function next() {
    if (isLast) {
      setFinished(true);
      return;
    }
    setIndex((i) => i + 1);
    setSelected([]);
    setResult(null);
  }

  if (finished) {
    const pct = Math.round((correctCount / questions.length) * 100);
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 22 }}
        className="mx-auto max-w-md"
      >
        <Card className="flex flex-col items-center gap-3 py-10 text-center">
          <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-primary text-primary">
            <span className="text-2xl font-bold">{pct}%</span>
          </div>
          <h2 className="text-lg font-semibold text-foreground">
            {isMistakes ? "Mistakes reviewed" : "Practice complete"}
          </h2>
          <p className="text-sm text-muted-foreground">
            {correctCount} of {questions.length} correct. Your topic mastery has
            been updated.
          </p>
          <div className="mt-2 flex flex-wrap justify-center gap-3">
            <Link
              href={isMistakes ? "/history" : "/practice"}
              className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              {isMistakes ? "Back to history" : "Practice again"}
            </Link>
            <Link
              href={`/exam/${sessionId}/results`}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Review answers
            </Link>
          </div>
        </Card>
      </motion.div>
    );
  }

  const correctIds = result?.correctOptionIds ?? [];

  return (
    <div className="mx-auto max-w-2xl">
      {/* Progress */}
      <div className="mb-4 flex items-center justify-between text-sm text-muted-foreground">
        <span>
          Question {index + 1} of {questions.length}
        </span>
        <span>{correctCount} correct</span>
      </div>
      <div className="mb-5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <motion.div
          className="h-full rounded-full bg-primary"
          animate={{ width: `${((index + (revealed ? 1 : 0)) / questions.length) * 100}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
        >
          <Card>
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {question.domainCode} · {question.domainTitle}
            </span>
            <p className="mt-2 text-base font-medium text-foreground">
              {question.prompt}
            </p>
            {isMulti && (
              <p className="mt-1 text-xs text-muted-foreground">Choose all that apply.</p>
            )}

            <ul className="mt-5 flex flex-col gap-2.5">
              {question.options.map((opt, i) => {
                const chosen = selected.includes(opt.id);
                const isCorrect = correctIds.includes(opt.id);
                let cls = chosen
                  ? "border-primary bg-primary/10"
                  : "border-border hover:bg-muted";
                if (revealed) {
                  if (isCorrect) cls = "border-success bg-success/10";
                  else if (chosen) cls = "border-danger bg-danger/10";
                  else cls = "border-border opacity-50";
                }
                return (
                  <li key={opt.id}>
                    <motion.button
                      type="button"
                      onClick={() => toggle(opt.id)}
                      disabled={revealed}
                      animate={
                        revealed && isCorrect
                          ? { scale: [1, 1.04, 1] }
                          : revealed && chosen && !isCorrect
                            ? { x: [0, -6, 6, -4, 4, 0] }
                            : {}
                      }
                      transition={{ duration: 0.4 }}
                      className={`flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm text-foreground transition-colors ${cls}`}
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center border text-xs font-semibold ${
                          isMulti ? "rounded-md" : "rounded-full"
                        } ${
                          (revealed && isCorrect) || (!revealed && chosen)
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border text-muted-foreground"
                        }`}
                      >
                        {LETTERS[i]}
                      </span>
                      <span className="flex-1">{opt.text}</span>
                      {revealed && isCorrect && <span className="text-success">✓</span>}
                      {revealed && chosen && !isCorrect && (
                        <span className="text-danger">✕</span>
                      )}
                    </motion.button>
                  </li>
                );
              })}
            </ul>

            {!revealed ? (
              <button
                type="button"
                onClick={check}
                disabled={selected.length === 0 || submitting}
                className="mt-5 w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
              >
                {submitting ? "Checking…" : "Check answer"}
              </button>
            ) : (
              <AnimatePresence>
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="overflow-hidden"
                >
                  <p
                    className={`mt-4 text-sm font-semibold ${
                      result.correct ? "text-success" : "text-danger"
                    }`}
                  >
                    {result.correct ? "Correct!" : "Not quite."}
                  </p>
                  {result.explanation && (
                    <p className="mt-2 rounded-md bg-muted p-3 text-sm text-muted-foreground">
                      {result.explanation}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={next}
                    className="mt-4 w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                  >
                    {isLast ? "See results" : "Next question"}
                  </button>
                </motion.div>
              </AnimatePresence>
            )}
          </Card>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
