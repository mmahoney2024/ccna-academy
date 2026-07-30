"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  renderGenerated,
  SUBNET_GENERATOR_QUESTION_KEYS,
  type GeneratedQuestion,
} from "@ccna/core/question-engine";
import { Card } from "@/components/ui";

const LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H"];
const BEST_STREAK_KEY = "ccna-subnet-best-streak";

const KIND_LABEL: Record<string, string> = {
  "subnet:usable-hosts": "Usable hosts",
  "subnet:network-address": "Network address",
  "subnet:broadcast-address": "Broadcast address",
  "subnet:subnet-mask": "Prefix → mask",
  "subnet:prefix-length": "Mask → prefix",
  "subnet:first-usable": "First usable host",
};

interface GameQuestion {
  index: number;
  key: string;
  question: GeneratedQuestion;
}

function makeQuestion(index: number, keys: string[]): GameQuestion {
  const key = keys[Math.floor(Math.random() * keys.length)];
  const seed = Math.floor(Math.random() * 2 ** 31);
  return { index, key, question: renderGenerated(key, seed) };
}

export function SubnettingGame() {
  const [filter, setFilter] = useState<string>("all");
  const [current, setCurrent] = useState<GameQuestion | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [total, setTotal] = useState(0);

  const keys = filter === "all" ? SUBNET_GENERATOR_QUESTION_KEYS : [filter];

  const nextQuestion = useCallback(
    (activeKeys: string[]) => {
      setCurrent((prev) => makeQuestion((prev?.index ?? -1) + 1, activeKeys));
      setSelected(null);
    },
    []
  );

  // First question after mount (avoids SSR/Math.random hydration mismatch).
  useEffect(() => {
    setBest(Number(localStorage.getItem(BEST_STREAK_KEY) ?? 0));
    nextQuestion(SUBNET_GENERATOR_QUESTION_KEYS);
  }, [nextQuestion]);

  const revealed = selected !== null;
  const correctId = current?.question.correctOptionIds[0];

  function choose(optionId: string) {
    if (revealed || !current) return;
    setSelected(optionId);
    setTotal((t) => t + 1);
    if (optionId === correctId) {
      setCorrect((c) => c + 1);
      setStreak((s) => {
        const next = s + 1;
        setBest((b) => {
          const nb = Math.max(b, next);
          try {
            localStorage.setItem(BEST_STREAK_KEY, String(nb));
          } catch {
            /* ignore */
          }
          return nb;
        });
        return next;
      });
    } else {
      setStreak(0);
    }
  }

  function onFilterChange(value: string) {
    setFilter(value);
    nextQuestion(value === "all" ? SUBNET_GENERATOR_QUESTION_KEYS : [value]);
  }

  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

  return (
    <div className="mx-auto max-w-2xl">
      {/* Stats */}
      <div className="mb-4 grid grid-cols-3 gap-3">
        <Card className="flex flex-col items-center py-3">
          <div className="flex items-center gap-1.5">
            <span className="text-lg">🔥</span>
            <AnimatePresence mode="popLayout">
              <motion.span
                key={streak}
                initial={{ scale: 0.4, opacity: 0, y: -6 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.4, opacity: 0 }}
                transition={{ type: "spring", stiffness: 500, damping: 22 }}
                className="text-2xl font-bold text-foreground"
              >
                {streak}
              </motion.span>
            </AnimatePresence>
          </div>
          <span className="text-xs text-muted-foreground">Streak</span>
        </Card>
        <Card className="flex flex-col items-center py-3">
          <span className="text-2xl font-bold text-foreground">{best}</span>
          <span className="text-xs text-muted-foreground">Best streak</span>
        </Card>
        <Card className="flex flex-col items-center py-3">
          <span className="text-2xl font-bold text-foreground">{accuracy}%</span>
          <span className="text-xs text-muted-foreground">
            Accuracy ({correct}/{total})
          </span>
        </Card>
      </div>

      {/* Type filter */}
      <div className="mb-4 flex items-center justify-between gap-3">
        <label htmlFor="kind" className="text-sm text-muted-foreground">
          Focus
        </label>
        <select
          id="kind"
          value={filter}
          onChange={(e) => onFilterChange(e.target.value)}
          className="rounded-lg border border-input bg-background px-3 py-1.5 text-sm text-foreground outline-none focus:border-ring"
        >
          <option value="all">All types</option>
          {SUBNET_GENERATOR_QUESTION_KEYS.map((k) => (
            <option key={k} value={k}>
              {KIND_LABEL[k] ?? k}
            </option>
          ))}
        </select>
      </div>

      {/* Question card */}
      <div className="min-h-[22rem]">
        <AnimatePresence mode="wait">
          {current && (
            <motion.div
              key={current.index}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
            >
              <Card>
                <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {KIND_LABEL[current.key] ?? "Subnetting"}
                </span>
                <p className="mt-2 text-base font-medium text-foreground">
                  {current.question.prompt}
                </p>

                <ul className="mt-5 flex flex-col gap-2.5">
                  {current.question.options.map((opt, i) => {
                    const isCorrect = opt.id === correctId;
                    const isChosen = opt.id === selected;
                    let cls = "border-border hover:bg-muted";
                    if (revealed) {
                      if (isCorrect)
                        cls = "border-success bg-success/10 text-foreground";
                      else if (isChosen)
                        cls = "border-danger bg-danger/10 text-foreground";
                      else cls = "border-border opacity-50";
                    }
                    return (
                      <li key={opt.id}>
                        <motion.button
                          type="button"
                          onClick={() => choose(opt.id)}
                          disabled={revealed}
                          animate={
                            revealed && isCorrect
                              ? { scale: [1, 1.04, 1] }
                              : revealed && isChosen
                                ? { x: [0, -6, 6, -4, 4, 0] }
                                : {}
                          }
                          transition={{ duration: 0.4 }}
                          className={`flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors ${cls}`}
                        >
                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
                              revealed && isCorrect
                                ? "border-success bg-success text-white"
                                : revealed && isChosen
                                  ? "border-danger bg-danger text-white"
                                  : "border-border text-muted-foreground"
                            }`}
                          >
                            {LETTERS[i]}
                          </span>
                          <span className="flex-1">{opt.text}</span>
                          {revealed && isCorrect && <span className="text-success">✓</span>}
                          {revealed && isChosen && !isCorrect && (
                            <span className="text-danger">✕</span>
                          )}
                        </motion.button>
                      </li>
                    );
                  })}
                </ul>

                <AnimatePresence>
                  {revealed && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <p className="mt-4 rounded-md bg-muted p-3 text-sm text-muted-foreground">
                        {current.question.explanation}
                      </p>
                      <button
                        type="button"
                        onClick={() => nextQuestion(keys)}
                        className="mt-4 w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                      >
                        Next question
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
