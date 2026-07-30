"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  isAnswered,
  summary,
  type ExamQuestion,
} from "@ccna/core/exam-engine";
import { useExamStore } from "@/lib/exam/store";
import { ExamTimer } from "./exam-timer";

export interface RunnerExam {
  sessionId: string;
  questions: ExamQuestion[];
  startedAt: number;
  timeLimitMs: number;
  passThresholdPct: number;
}

const LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H"];

export function ExamRunner({ exam }: { exam: RunnerExam }) {
  const router = useRouter();
  const { sessionId, state, load, toggleOption, toggleFlag, goTo, next, prev, clear } =
    useExamStore();
  const [showReview, setShowReview] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    load({
      sessionId: exam.sessionId,
      questions: exam.questions,
      startedAt: exam.startedAt,
      timeLimitMs: exam.timeLimitMs,
      passThresholdPct: exam.passThresholdPct,
    });
  }, [exam, load]);

  const submit = useCallback(async () => {
    if (submitting || !state) return;
    setSubmitting(true);
    try {
      await fetch(`/api/exam/${exam.sessionId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ responses: state.responses }),
      });
      clear();
      router.push(`/exam/${exam.sessionId}/results`);
    } catch {
      setSubmitting(false);
    }
  }, [submitting, state, exam.sessionId, clear, router]);

  const sum = useMemo(() => (state ? summary(state) : null), [state]);

  // Wait until the store is loaded for THIS session.
  if (!state || sessionId !== exam.sessionId) {
    return (
      <div className="py-20 text-center text-sm text-muted-foreground">
        Loading exam…
      </div>
    );
  }

  const question = state.questions[state.currentIndex];
  const selected = state.responses[question.id] ?? [];
  const flagged = state.flagged.includes(question.id);
  const isMulti = question.format === "MCQ_MULTI";
  const atFirst = state.currentIndex === 0;
  const atLast = state.currentIndex === state.questions.length - 1;

  return (
    <div className="mx-auto max-w-4xl">
      {/* Exam header */}
      <div className="mb-4 flex items-center justify-between gap-4 rounded-lg border border-border bg-card px-4 py-3">
        <span className="text-sm font-medium text-foreground">
          Question {state.currentIndex + 1} of {state.questions.length}
        </span>
        <div className="flex items-center gap-4">
          <span className="text-xs text-muted-foreground">
            {sum?.answered}/{sum?.total} answered
          </span>
          <ExamTimer state={state} onExpire={submit} />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_240px]">
        {/* Question panel */}
        <div className="rounded-xl border border-border bg-card p-6">
          <div className="mb-4 flex items-start justify-between gap-4">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {question.domainCode} · {question.domainTitle}
            </span>
            <button
              type="button"
              onClick={() => toggleFlag(question.id)}
              aria-pressed={flagged}
              className={`shrink-0 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                flagged
                  ? "border-warning bg-warning/10 text-warning"
                  : "border-border text-muted-foreground hover:bg-muted"
              }`}
            >
              {flagged ? "★ Flagged" : "☆ Flag"}
            </button>
          </div>

          <p className="text-base font-medium text-foreground">{question.prompt}</p>
          {isMulti && (
            <p className="mt-1 text-xs text-muted-foreground">Choose all that apply.</p>
          )}

          <ul className="mt-5 flex flex-col gap-2.5">
            {question.options.map((opt, i) => {
              const isSel = selected.includes(opt.id);
              return (
                <li key={opt.id}>
                  <button
                    type="button"
                    onClick={() => toggleOption(question.id, opt.id)}
                    aria-pressed={isSel}
                    className={`flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors ${
                      isSel
                        ? "border-primary bg-primary/10 text-foreground"
                        : "border-border hover:bg-muted"
                    }`}
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center border text-xs font-semibold ${
                        isMulti ? "rounded-md" : "rounded-full"
                      } ${
                        isSel
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border text-muted-foreground"
                      }`}
                    >
                      {LETTERS[i]}
                    </span>
                    <span>{opt.text}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="mt-6 flex items-center justify-between">
            <button
              type="button"
              onClick={prev}
              disabled={atFirst}
              className="rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-40"
            >
              Previous
            </button>
            {atLast ? (
              <button
                type="button"
                onClick={() => setShowReview(true)}
                className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Review &amp; submit
              </button>
            ) : (
              <button
                type="button"
                onClick={next}
                className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Next
              </button>
            )}
          </div>
        </div>

        {/* Navigator */}
        <aside className="rounded-xl border border-border bg-card p-4">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Questions
          </p>
          <div className="grid grid-cols-6 gap-1.5 lg:grid-cols-5">
            {state.questions.map((q, i) => {
              const answered = isAnswered(state, q.id);
              const isFlag = state.flagged.includes(q.id);
              const current = i === state.currentIndex;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Question ${i + 1}${answered ? ", answered" : ""}${
                    isFlag ? ", flagged" : ""
                  }`}
                  className={`relative flex h-8 items-center justify-center rounded-md border text-xs font-medium transition-colors ${
                    current
                      ? "border-primary ring-2 ring-primary/40"
                      : "border-border"
                  } ${
                    answered
                      ? "bg-primary/15 text-primary"
                      : "bg-background text-muted-foreground hover:bg-muted"
                  }`}
                >
                  {i + 1}
                  {isFlag && (
                    <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-warning" />
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setShowReview(true)}
            className="mt-4 w-full rounded-md border border-border px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            Review &amp; submit
          </button>
        </aside>
      </div>

      {/* Review modal */}
      {showReview && sum && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Close"
            onClick={() => setShowReview(false)}
            className="absolute inset-0 bg-foreground/40"
          />
          <div className="relative w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-xl">
            <h2 className="text-lg font-semibold text-foreground">Submit exam?</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Review your progress before submitting. You can&apos;t change answers
              afterward.
            </p>
            <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg bg-muted p-3">
                <dd className="text-xl font-bold text-foreground">{sum.answered}</dd>
                <dt className="text-xs text-muted-foreground">Answered</dt>
              </div>
              <div className="rounded-lg bg-muted p-3">
                <dd className="text-xl font-bold text-foreground">{sum.unanswered}</dd>
                <dt className="text-xs text-muted-foreground">Unanswered</dt>
              </div>
              <div className="rounded-lg bg-muted p-3">
                <dd className="text-xl font-bold text-foreground">{sum.flagged}</dd>
                <dt className="text-xs text-muted-foreground">Flagged</dt>
              </div>
            </dl>
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setShowReview(false)}
                className="flex-1 rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                Keep working
              </button>
              <button
                type="button"
                onClick={submit}
                disabled={submitting}
                className="flex-1 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
              >
                {submitting ? "Submitting…" : "Submit exam"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
