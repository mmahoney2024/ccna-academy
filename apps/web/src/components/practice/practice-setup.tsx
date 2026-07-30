"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui";

export interface DomainOption {
  code: string;
  title: string;
}

const COUNTS = [5, 10, 20];

export function PracticeSetup({ domains }: { domains: DomainOption[] }) {
  const router = useRouter();
  const [count, setCount] = useState(10);
  const [domain, setDomain] = useState("all");
  const [starting, setStarting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function start(mode: "PRACTICE" | "DAILY20", n: number, allDomains = false) {
    setStarting(mode);
    setError(null);
    try {
      const res = await fetch("/api/practice/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          count: n,
          mode,
          domainCodes: allDomains || domain === "all" ? undefined : [domain],
        }),
      });
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as { error?: string };
        setError(d.error ?? "Could not start practice.");
        setStarting(null);
        return;
      }
      const d = (await res.json()) as { sessionId: string };
      router.push(`/practice/${d.sessionId}`);
    } catch {
      setError("Network error. Please try again.");
      setStarting(null);
    }
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {error && (
        <p className="rounded-md border border-danger/40 bg-danger/10 p-3 text-sm text-danger md:col-span-2">
          {error}
        </p>
      )}

      <Card>
        <h2 className="text-base font-semibold text-foreground">Adaptive practice</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Questions are chosen to target your weakest topics, with instant
          feedback after each.
        </p>

        <div className="mt-4">
          <p className="mb-2 text-sm font-medium text-foreground">Questions</p>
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

        <div className="mt-4">
          <label htmlFor="pdomain" className="mb-2 block text-sm font-medium text-foreground">
            Focus
          </label>
          <select
            id="pdomain"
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

        <button
          type="button"
          onClick={() => start("PRACTICE", count)}
          disabled={starting !== null}
          className="mt-5 w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
        >
          {starting === "PRACTICE" ? "Starting…" : "Start practice"}
        </button>
      </Card>

      <Card className="flex flex-col">
        <h2 className="text-base font-semibold text-foreground">Daily 20</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          A fixed set of 20 adaptive questions across all domains — a solid daily
          workout.
        </p>
        <div className="flex flex-1 items-end">
          <button
            type="button"
            onClick={() => start("DAILY20", 20, true)}
            disabled={starting !== null}
            className="mt-5 w-full rounded-lg border border-primary bg-primary/10 px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-primary/20 disabled:opacity-50"
          >
            {starting === "DAILY20" ? "Starting…" : "Start Daily 20"}
          </button>
        </div>
      </Card>
    </div>
  );
}
