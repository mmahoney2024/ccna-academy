import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/session";
import { getStudyHistory, type HistoryEntry } from "@/lib/history/service";
import { Card, PageHeader } from "@/components/ui";
import { Reveal } from "@/components/motion";
import { ReviewMistakesButton } from "@/components/history/review-mistakes-button";

export const dynamic = "force-dynamic";

const MODE_META: Record<string, { label: string; cls: string }> = {
  EXAM: { label: "Exam", cls: "bg-primary/15 text-primary" },
  PRACTICE: { label: "Practice", cls: "bg-success/15 text-success" },
  DAILY20: { label: "Daily 20", cls: "bg-warning/15 text-warning" },
  MISTAKES: { label: "Mistakes", cls: "bg-danger/15 text-danger" },
};

function formatDate(d: Date | null): string {
  if (!d) return "—";
  return new Date(d).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatDuration(ms: number | null): string | null {
  if (!ms || ms <= 0) return null;
  const totalSec = Math.round(ms / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  if (min === 0) return `${sec}s`;
  return `${min}m ${sec}s`;
}

function HistoryRow({ e }: { e: HistoryEntry }) {
  const meta = MODE_META[e.mode] ?? {
    label: e.mode,
    cls: "bg-muted text-muted-foreground",
  };
  const duration = formatDuration(e.durationMs);
  const scoreGood = e.mode === "EXAM" ? e.passed === true : e.scorePct >= 80;

  return (
    <Link href={`/exam/${e.id}/results`} className="block">
      <Card className="flex items-center gap-4 transition-colors hover:bg-muted/50">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${meta.cls}`}
            >
              {meta.label}
            </span>
            {e.mode === "EXAM" && e.passed !== null && (
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  e.passed
                    ? "bg-success/15 text-success"
                    : "bg-danger/15 text-danger"
                }`}
              >
                {e.passed ? "Passed" : "Not passed"}
              </span>
            )}
          </div>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {formatDate(e.completedAt ?? e.startedAt)}
            {duration ? ` · ${duration}` : ""}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <div
            className={`text-lg font-bold ${
              scoreGood ? "text-success" : "text-foreground"
            }`}
          >
            {Math.round(e.scorePct)}%
          </div>
          <div className="text-xs text-muted-foreground">
            {e.correctCount}/{e.totalQuestions} correct
          </div>
        </div>
      </Card>
    </Link>
  );
}

export default async function HistoryPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const { entries, mistakeCount } = await getStudyHistory(user.id);

  return (
    <>
      <PageHeader
        title="Study history"
        subtitle="Every completed exam and practice set, and a way to turn your misses into targeted review."
      />

      <Reveal>
        <Card className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-foreground">
              Review your mistakes
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {mistakeCount > 0
                ? `You have ${mistakeCount} question${
                    mistakeCount === 1 ? "" : "s"
                  } you last got wrong. Practice just those.`
                : "Nothing to review — you've cleared every question you'd missed. Nice."}
            </p>
          </div>
          <ReviewMistakesButton count={mistakeCount} />
        </Card>
      </Reveal>

      {entries.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 py-16 text-center">
          <p className="max-w-sm text-sm text-muted-foreground">
            No completed sessions yet. Finish a practice set or an exam and it
            will show up here with your score.
          </p>
          <div className="flex gap-3">
            <Link
              href="/practice"
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Start practicing
            </Link>
            <Link
              href="/exam"
              className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              Take an exam
            </Link>
          </div>
        </Card>
      ) : (
        <section className="flex flex-col gap-3">
          {entries.map((e, i) => (
            <Reveal key={e.id} delay={Math.min(i * 0.03, 0.3)}>
              <HistoryRow e={e} />
            </Reveal>
          ))}
        </section>
      )}
    </>
  );
}
