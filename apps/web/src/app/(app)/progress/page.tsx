import Link from "next/link";
import { MASTERY_LEVEL_LABEL } from "@ccna/core/adaptive";
import { getCurrentUser } from "@/lib/auth/session";
import { getProgress } from "@/lib/adaptive/analytics";
import { getGamification } from "@/lib/gamification/service";
import { Card, PageHeader, ProgressBar, StatTile } from "@/components/ui";
import { Reveal } from "@/components/motion";
import { AchievementsSection } from "@/components/gamification/achievements";

export const dynamic = "force-dynamic";

function domainIndex(code: string): number {
  const n = Number(code.split(".")[0]);
  return Number.isFinite(n) && n >= 1 && n <= 6 ? n : 1;
}

const LEVEL_CLASS: Record<string, string> = {
  learning: "bg-warning/15 text-warning",
  proficient: "bg-primary/15 text-primary",
  mastered: "bg-success/15 text-success",
  new: "bg-muted text-muted-foreground",
};

export default async function ProgressPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const [p, gamification] = await Promise.all([
    getProgress(user.id),
    getGamification(user.id),
  ]);

  if (!p.hasData) {
    return (
      <>
        <PageHeader title="Progress" subtitle="Your mastery across the exam domains." />
        <Card className="mb-8 flex flex-col items-center gap-3 py-16 text-center">
          <p className="max-w-sm text-sm text-muted-foreground">
            Answer some questions and your per-topic mastery, weak areas, and
            trends will show up here.
          </p>
          <Link
            href="/practice"
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Start practicing
          </Link>
        </Card>
        <AchievementsSection
          achievements={gamification.achievements}
          streak={gamification.streak}
        />
      </>
    );
  }

  return (
    <>
      <PageHeader title="Progress" subtitle="Your mastery across the exam domains." />

      <section className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="Overall mastery" value={`${p.overallMastery}%`} />
        <StatTile label="Questions answered" value={String(p.totalAnswered)} />
        <StatTile label="Accuracy" value={`${p.accuracy}%`} hint={`${p.totalCorrect} correct`} />
        <StatTile
          label="Exams taken"
          value={String(p.examsTaken)}
          hint={p.examsTaken > 0 ? `Best ${p.bestExamPct}%` : undefined}
        />
      </section>

      {/* Weak topics */}
      <section className="mb-8">
        <h2 className="mb-4 text-lg font-semibold text-foreground">Focus areas</h2>
        {p.weakTopics.length === 0 ? (
          <Card>
            <p className="text-sm text-muted-foreground">
              No weak topics right now — keep it up. Take an exam to test broadly.
            </p>
          </Card>
        ) : (
          <div className="grid gap-3">
            {p.weakTopics.map((t, i) => (
              <Reveal key={t.code} delay={i * 0.04}>
                <Card className="flex items-center gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                      <span className="truncate font-medium text-foreground">
                        {t.code} · {t.title}
                      </span>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${LEVEL_CLASS[t.level]}`}
                      >
                        {MASTERY_LEVEL_LABEL[t.level]}
                      </span>
                    </div>
                    <ProgressBar value={t.mastery} colorVar="--warning" />
                  </div>
                </Card>
              </Reveal>
            ))}
          </div>
        )}
      </section>

      {/* Per-domain mastery */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-foreground">By domain</h2>
        <div className="grid gap-3">
          {p.domains.map((d, i) => (
            <Reveal key={d.code} delay={i * 0.04}>
              <Card className="flex items-center gap-4">
                <div className="min-w-0 flex-1">
                  <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                    <span className="truncate font-medium text-foreground">
                      {d.code} · {d.title}
                    </span>
                    <span className="shrink-0 text-muted-foreground">
                      {d.attempts > 0 ? `${d.mastery}% · ${d.attempts} answered` : "Not started"}
                    </span>
                  </div>
                  <ProgressBar value={d.mastery} colorVar={`--domain-${domainIndex(d.code)}`} />
                </div>
              </Card>
            </Reveal>
          ))}
        </div>
      </section>

      <div className="mt-8">
        <AchievementsSection
          achievements={gamification.achievements}
          streak={gamification.streak}
        />
      </div>
    </>
  );
}
