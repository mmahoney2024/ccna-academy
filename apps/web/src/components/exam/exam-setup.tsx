"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui";

export interface DomainOption {
  code: string;
  title: string;
}

const COUNTS = [5, 10, 20];

export function ExamSetup({ domains }: { domains: DomainOption[] }) {
  const router = useRouter();
  const [count, setCount] = useState(10);
  const [domain, setDomain] = useState("all");
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function start() {
    setStarting(true);
    setError(null);
    try {
      const res = await fetch("/api/exam/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          count,
          domainCodes: domain === "all" ? undefined : [domain],
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setError(data.error ?? "Could not start the exam.");
        setStarting(false);
        return;
      }
      const data = (await res.json()) as { sessionId: string };
      router.push(`/exam/${data.sessionId}`);
    } catch {
      setError("Network error. Please try again.");
      setStarting(false);
    }
  }

  return (
    <Card className="max-w-xl">
      {error && (
        <p className="mb-4 rounded-md border border-danger/40 bg-danger/10 p-3 text-sm text-danger">
          {error}
        </p>
      )}

      <div className="mb-6">
        <p className="mb-2 text-sm font-medium text-foreground">Number of questions</p>
        <div className="flex gap-2">
          {COUNTS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCount(c)}
              className={`rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                count === c
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border text-muted-foreground hover:bg-muted"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-6">
        <label
          htmlFor="domain"
          className="mb-2 block text-sm font-medium text-foreground"
        >
          Domain
        </label>
        <select
          id="domain"
          value={domain}
          onChange={(e) => setDomain(e.target.value)}
          className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-ring"
        >
          <option value="all">All domains</option>
          {domains.map((d) => (
            <option key={d.code} value={d.code}>
              {d.code} · {d.title}
            </option>
          ))}
        </select>
      </div>

      <p className="mb-4 text-xs text-muted-foreground">
        Timed at 90 seconds per question. Pass mark 80%. You can flag questions and
        review before submitting.
      </p>

      <button
        type="button"
        onClick={start}
        disabled={starting}
        className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
      >
        {starting ? "Starting…" : "Start exam"}
      </button>
    </Card>
  );
}
