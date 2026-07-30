"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { IosSession, gradeDevice, type GradeCheck } from "@ccna/core/ios-sim";
import type { CliLab } from "@/lib/cli/labs";
import { Card } from "@/components/ui";

type LineKind = "cmd" | "caret" | "out" | "err" | "hint";
interface Line {
  kind: LineKind;
  text: string;
}

const LINE_CLASS: Record<LineKind, string> = {
  cmd: "text-slate-100",
  caret: "text-amber-400",
  out: "text-slate-300",
  err: "text-red-400",
  hint: "text-sky-400",
};

export function CliLabTerminal({ lab }: { lab: CliLab }) {
  const sessionRef = useRef<IosSession | null>(null);
  if (!sessionRef.current) sessionRef.current = new IosSession(lab.device);

  const [lines, setLines] = useState<Line[]>([
    { kind: "out", text: `${lab.title} — type commands below. Start with 'enable'.` },
  ]);
  const [prompt, setPrompt] = useState(sessionRef.current.prompt());
  const [input, setInput] = useState("");
  const [checks, setChecks] = useState<GradeCheck[]>([]);
  const [passed, setPassed] = useState(false);
  const [showHints, setShowHints] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Initial (empty) progress check.
  useEffect(() => {
    setChecks(gradeDevice(sessionRef.current!.device, lab.spec).checks);
  }, [lab.spec]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [lines]);

  function run(command: string) {
    const s = sessionRef.current!;
    const p = s.prompt();
    const result = s.exec(command);

    const added: Line[] = [{ kind: "cmd", text: `${p}${command}` }];
    if (result.errorCaretIndex != null) {
      added.push({
        kind: "caret",
        text: " ".repeat(p.length + result.errorCaretIndex) + "^",
      });
    }
    for (const o of result.output) {
      added.push({ kind: o.startsWith("%") ? "err" : "out", text: o });
    }
    if (result.hint) added.push({ kind: "hint", text: `↳ ${result.hint}` });

    setLines((l) => [...l, ...added]);
    setPrompt(s.prompt());

    const graded = gradeDevice(s.device, lab.spec);
    setChecks(graded.checks);
    if (graded.passed) setPassed(true);
  }

  function submit() {
    if (input.trim().length > 0) {
      setHistory((h) => [...h, input]);
      run(input);
    } else {
      setLines((l) => [...l, { kind: "cmd", text: prompt }]);
    }
    setInput("");
    setHistIdx(-1);
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      submit();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (history.length === 0) return;
      const next = histIdx === -1 ? history.length - 1 : Math.max(0, histIdx - 1);
      setHistIdx(next);
      setInput(history[next]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (histIdx === -1) return;
      const next = histIdx + 1;
      if (next >= history.length) {
        setHistIdx(-1);
        setInput("");
      } else {
        setHistIdx(next);
        setInput(history[next]);
      }
    }
  }

  function reset() {
    sessionRef.current = new IosSession(lab.device);
    setLines([{ kind: "out", text: "Lab reset. Start with 'enable'." }]);
    setPrompt(sessionRef.current.prompt());
    setInput("");
    setChecks(gradeDevice(sessionRef.current.device, lab.spec).checks);
    setPassed(false);
    setHistory([]);
    setHistIdx(-1);
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
      {/* Terminal */}
      <div
        className="flex min-h-[26rem] flex-col overflow-hidden rounded-xl border border-slate-800 bg-slate-950"
        onClick={() => inputRef.current?.focus()}
      >
        <div className="flex items-center gap-1.5 border-b border-slate-800 px-4 py-2">
          <span className="h-2.5 w-2.5 rounded-full bg-red-500/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-green-500/70" />
          <span className="ml-2 font-mono text-xs text-slate-500">console</span>
        </div>

        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-4 font-mono text-[13px] leading-relaxed"
        >
          {lines.map((line, i) => (
            <div key={i} className={`whitespace-pre-wrap ${LINE_CLASS[line.kind]}`}>
              {line.text || " "}
            </div>
          ))}
          <div className="flex text-[13px]">
            <span className="whitespace-pre text-emerald-400">{prompt}</span>
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              // eslint-disable-next-line jsx-a11y/no-autofocus
              autoFocus
              className="flex-1 bg-transparent font-mono text-slate-100 caret-emerald-400 outline-none"
              aria-label="Command input"
            />
          </div>
        </div>
      </div>

      {/* Objective + progress */}
      <div className="flex flex-col gap-4">
        <Card>
          <h3 className="text-sm font-semibold text-foreground">Goal</h3>
          <p className="mt-1 text-sm text-muted-foreground">{lab.summary}</p>
          <ul className="mt-3 list-disc space-y-1 pl-4 text-sm text-muted-foreground">
            {lab.objectives.map((o) => (
              <li key={o}>{o}</li>
            ))}
          </ul>
        </Card>

        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-foreground">Progress</h3>
            <button
              type="button"
              onClick={reset}
              className="text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              Reset
            </button>
          </div>

          <AnimatePresence>
            {passed && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-3 rounded-md bg-success/15 px-3 py-2 text-sm font-semibold text-success"
              >
                🎉 Lab complete — all checks passed!
              </motion.div>
            )}
          </AnimatePresence>

          <ul className="space-y-2">
            {checks.map((c, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <motion.span
                  animate={c.passed ? { scale: [1, 1.3, 1] } : {}}
                  className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] ${
                    c.passed
                      ? "bg-success text-white"
                      : "border border-border text-transparent"
                  }`}
                >
                  ✓
                </motion.span>
                <span className={c.passed ? "text-foreground" : "text-muted-foreground"}>
                  {c.description}
                </span>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <button
            type="button"
            onClick={() => setShowHints((v) => !v)}
            className="text-sm font-semibold text-foreground"
          >
            {showHints ? "Hide hints" : "Show hints"}
          </button>
          {showHints && (
            <ul className="mt-3 list-disc space-y-1 pl-4 text-sm text-muted-foreground">
              {lab.hints.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
