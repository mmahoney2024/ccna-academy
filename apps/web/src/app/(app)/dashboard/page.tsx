import Link from "next/link";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import { Card, PageHeader, ProgressBar, StatTile } from "@/components/ui";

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
                Take a practice set to get your first mastery readings across the
                six exam domains.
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
        <StatTile label="Day streak" value="0" hint="Study daily to build it" />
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

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {domains.map((domain, i) => {
            const colorVar = `--domain-${i + 1}`;
            const mastery = Math.round((masteryByTopic.get(domain.id) ?? 0) * 100);
            return (
              <Card key={domain.id} className="flex flex-col gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className="mt-0.5 h-9 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: `hsl(var(${colorVar}))` }}
                    />
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground">
                        Domain {domain.code}
                      </p>
                      <h3 className="text-sm font-semibold leading-tight text-foreground">
                        {domain.title}
                      </h3>
                    </div>
                  </div>
                  <span
                    className="shrink-0 rounded-full px-2 py-0.5 text-xs font-bold"
                    style={{
                      backgroundColor: `hsl(var(${colorVar}) / 0.12)`,
                      color: `hsl(var(${colorVar}))`,
                    }}
                  >
                    {domain.weight}%
                  </span>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs text-muted-foreground">
                    <span>{domain._count.children} objectives</span>
                    <span>{mastery}% mastery</span>
                  </div>
                  <ProgressBar value={mastery} colorVar={colorVar} />
                </div>
              </Card>
            );
          })}
        </div>
      </section>
    </>
  );
}
