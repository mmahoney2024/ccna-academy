import { describe, expect, it } from "vitest";
import type { ExamQuestion } from "./types.js";
import {
  createExamState,
  goTo,
  isAnswered,
  isExpired,
  next,
  remainingMs,
  summary,
  toggleFlag,
  toggleOption,
} from "./session.js";
import { gradeExam, type GradingKey } from "./scoring.js";

const questions: ExamQuestion[] = [
  {
    id: "q1",
    topicId: "t1",
    domainCode: "1.0",
    domainTitle: "Network Fundamentals",
    format: "MCQ_SINGLE",
    prompt: "Single?",
    options: [
      { id: "a", text: "A" },
      { id: "b", text: "B" },
    ],
  },
  {
    id: "q2",
    topicId: "t2",
    domainCode: "1.0",
    domainTitle: "Network Fundamentals",
    format: "MCQ_MULTI",
    prompt: "Multi?",
    options: [
      { id: "x", text: "X" },
      { id: "y", text: "Y" },
      { id: "z", text: "Z" },
    ],
  },
];

const start = 1_000_000;
const TIME_LIMIT = 60_000;

function fresh() {
  return createExamState({ questions, startedAt: start, timeLimitMs: TIME_LIMIT });
}

describe("exam session", () => {
  it("single-select replaces the prior choice", () => {
    let s = fresh();
    s = toggleOption(s, "q1", "a");
    expect(s.responses.q1).toEqual(["a"]);
    s = toggleOption(s, "q1", "b");
    expect(s.responses.q1).toEqual(["b"]);
  });

  it("single-select toggles off when reselected", () => {
    let s = fresh();
    s = toggleOption(s, "q1", "a");
    s = toggleOption(s, "q1", "a");
    expect(isAnswered(s, "q1")).toBe(false);
  });

  it("multi-select accumulates and removes options", () => {
    let s = fresh();
    s = toggleOption(s, "q2", "x");
    s = toggleOption(s, "q2", "z");
    expect(s.responses.q2).toEqual(["x", "z"]);
    s = toggleOption(s, "q2", "x");
    expect(s.responses.q2).toEqual(["z"]);
  });

  it("ignores unknown questions and options", () => {
    let s = fresh();
    s = toggleOption(s, "nope", "a");
    s = toggleOption(s, "q1", "zzz");
    expect(s.responses).toEqual({});
  });

  it("navigation is clamped", () => {
    let s = fresh();
    expect(s.currentIndex).toBe(0);
    s = next(s);
    expect(s.currentIndex).toBe(1);
    s = next(s); // past end
    expect(s.currentIndex).toBe(1);
    s = goTo(s, 5);
    expect(s.currentIndex).toBe(1);
  });

  it("summary and flags track progress", () => {
    let s = fresh();
    s = toggleOption(s, "q1", "a");
    s = toggleFlag(s, "q2");
    const sum = summary(s);
    expect(sum).toEqual({ total: 2, answered: 1, unanswered: 1, flagged: 1 });
  });

  it("computes remaining time and expiry", () => {
    const s = fresh();
    expect(remainingMs(s, start)).toBe(TIME_LIMIT);
    expect(remainingMs(s, start + 20_000)).toBe(40_000);
    expect(remainingMs(s, start + 999_999)).toBe(0);
    expect(isExpired(s, start + TIME_LIMIT)).toBe(true);
    expect(isExpired(s, start + 1)).toBe(false);
  });

  it("does not mutate the input state", () => {
    const s = fresh();
    const after = toggleOption(s, "q1", "a");
    expect(s.responses).toEqual({});
    expect(after).not.toBe(s);
  });
});

describe("exam grading", () => {
  const keys: GradingKey[] = [
    {
      questionId: "q1",
      domainCode: "1.0",
      domainTitle: "Network Fundamentals",
      correctOptionIds: ["a"],
    },
    {
      questionId: "q2",
      domainCode: "1.0",
      domainTitle: "Network Fundamentals",
      correctOptionIds: ["x", "z"],
    },
  ];

  it("grades a perfect exam", () => {
    const result = gradeExam(keys, { q1: ["a"], q2: ["x", "z"] }, 80);
    expect(result.correct).toBe(2);
    expect(result.scorePct).toBe(100);
    expect(result.passed).toBe(true);
    expect(result.perDomain[0]).toMatchObject({ total: 2, correct: 2, pct: 100 });
  });

  it("multi-select is all-or-nothing", () => {
    const result = gradeExam(keys, { q1: ["a"], q2: ["x"] }, 80);
    expect(result.correct).toBe(1);
    expect(result.scorePct).toBe(50);
    expect(result.passed).toBe(false);
  });

  it("order of selected options does not matter", () => {
    const result = gradeExam(keys, { q1: ["a"], q2: ["z", "x"] }, 80);
    expect(result.perQuestion[1].correct).toBe(true);
  });

  it("treats unanswered questions as incorrect", () => {
    const result = gradeExam(keys, { q1: ["a"] }, 50);
    expect(result.correct).toBe(1);
    expect(result.scorePct).toBe(50);
    expect(result.passed).toBe(true); // exactly at threshold
  });
});
