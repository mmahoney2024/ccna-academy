"use client";

import { useEffect, useRef, useState } from "react";
import { remainingMs, type ExamState } from "@ccna/core/exam-engine";

function format(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(s).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${m}:${ss}`;
}

export function ExamTimer({
  state,
  onExpire,
}: {
  state: ExamState;
  onExpire: () => void;
}) {
  const [now, setNow] = useState(() => Date.now());
  const fired = useRef(false);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const remaining = remainingMs(state, now);

  useEffect(() => {
    if (remaining <= 0 && !fired.current) {
      fired.current = true;
      onExpire();
    }
  }, [remaining, onExpire]);

  const low = remaining <= 60_000;

  return (
    <span
      role="timer"
      aria-label="Time remaining"
      className={`font-mono text-sm font-semibold tabular-nums ${
        low ? "text-danger" : "text-foreground"
      }`}
    >
      {format(remaining)}
    </span>
  );
}
