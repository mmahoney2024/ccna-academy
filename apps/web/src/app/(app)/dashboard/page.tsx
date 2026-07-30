import Link from "next/link";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import { getStreak } from "@/lib/gamification/service";
import { Card, PageHeader, StatTile } from "@/components/ui";
import { DomainCards } from "@/components/dashboard/domain-cards";

export const dynamic = "force-dynamic";

function firstName(displayName: string | null, email: string): string {
  if (displayName?.trim()) return displayName.trim().split(/\s+/)[0];
  return email.split("@")[0];
}

export default async function DashboardPage() {
  const user = await getCurrentUser();
  // Layout already guards auth; this narrows the type for TypeScript.
  if (!user) return null;

  const [domains, attemptsCount, metrics, dueFlashcards] = await Promise.all([
    prisma.topic.findMany({
      where: { level: 0 },
      orderBy: { order: "asc" },
      select: {
        id: true,
        code: true,
        title: true,
        weight: true,
        _count: { select: { children: true } },
      },
    }),
    prisma.attempt.count({ where: { userId: user.id } }),
    prisma.performanceMetric.findMany({
      where: { userId: user.id },
      select: { topicId: true, masteryScore: true },
    }),
    prisma.flashcard.count({
      where: { userId: user.id, dueAt: { lte: new Date() } },
    }),
  ]);

  const streak = await getStreak(user.id);

  const masteryByTopic = new Map(metrics.map((m) => [m.topicId, m.masteryScore]));
  const overallMastery =
    metrics.length > 0
      ? Math.round(
          (metrics.reduce((sum, m) => sum + m.masteryScore, 0) / metrics.length) *
            100
        )
      : 0;

  const name = firstName(user.displayName, user.email);
  const isNew = attemptsCount === 0;

  return (
    <>
      <PageHeader
        title={`Welcome, ${name}`}
        subtitle="Your CCNA 200-301 study hub."
      />

      {isNew && (
        <Card className="mb-6 border-primary/30 bg-primary/5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-foreground">
                Ready to start?
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Start an adaptive practice set — it targets your weakest topics
                and updates your mastery as you go.
              </p>
            </div>
            <Link
              href="/practice"
              className="inline-flex shrink-0 items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Start practicing
            </Link>
          </div>
        </Card>
      )}

      <section className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="Questions answered" value={String(attemptsCount)} />
        <StatTile label="Overall mastery" value={`${overallMastery}%`} />
        <StatTile label="Flashcards due" value={String(dueFlashcards)} />
        <StatTile
          label="Day streak"
          value={String(streak.current)}
          hint={streak.longest > 0 ? `Best ${streak.longest}` : "Study daily to build it"}
        />
      </section>

      <section>
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="text-lg font-semibold text-foreground">
            Exam domains
          </h2>
          <span className="text-xs text-muted-foreground">
            CCNA 200-301 &middot; v1.1 blueprint
          </span>
        </div>

        <DomainCards
          domains={domains.map((domain, i) => ({
            id: domain.id,
            code: domain.code,
            title: domain.title,
            weight: domain.weight,
            objectives: domain._count.children,
            mastery: Math.round((masteryByTopic.get(domain.id) ?? 0) * 100),
            colorVar: `--domain-${i + 1}`,
          }))}
        />
      </section>
    </>
  );
}
