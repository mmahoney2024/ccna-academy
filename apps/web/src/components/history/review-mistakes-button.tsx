"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function ReviewMistakesButton({ count }: { count: number }) {
  const router = useRouter();
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function start() {
    setStarting(true);
    setError(null);
    try {
      const res = await fetch("/api/practice/mistakes", { method: "POST" });
      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as
          | { error?: string }
          | null;
        setError(body?.error ?? "Could not start a review right now.");
        setStarting(false);
        return;
      }
      const { sessionId } = (await res.json()) as { sessionId: string };
      router.push(`/practice/${sessionId}`);
    } catch {
      setError("Could not start a review right now.");
      setStarting(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        onClick={start}
        disabled={starting || count === 0}
        className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
      >
        {starting
          ? "Building your set…"
          : count > 0
            ? `Review your ${count} missed question${count === 1 ? "" : "s"}`
            : "No mistakes to review"}
      </button>
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  );
}
