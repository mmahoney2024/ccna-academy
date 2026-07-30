import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import { Card, PageHeader, ProgressBar } from "@/components/ui";

export const dynamic = "force-dynamic";

const LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H"];

function domainCodeOf(topicCode: string | undefined): string {
  return topicCode ? `${topicCode.split(".")[0]}.0` : "?";
}

function domainIndex(domainCode: string): number {
  const n = Number(domainCode.split(".")[0]);
  return Number.isFinite(n) && n >= 1 && n <= 6 ? n : 1;
}

export default async function ExamResultsPage({
  params,
}: {
  params: { id: string };
}) {
  const user = await getCurrentUser();
  if (!user) return null;

  const session = await prisma.studySession.findFirst({
    where: { id: params.id, userId: user.id, mode: "EXAM" },
    select: {
      status: true,
      scorePct: true,
      correctCount: true,
      totalQuestions: true,
      passed: true,
      durationMs: true,
    },
  });
  if (!session || session.status !== "COMPLETED") notFound();

  const [attempts, domains] = await Promise.all([
    prisma.attempt.findMany({
      where: { studySessionId: params.id },
      orderBy: { createdAt: "asc" },
      select: {
        isCorrect: true,
        selectedAnswerIdsJson: true,
        topic: { select: { code: true } },
        question: {
          select: {
            prompt: true,
            explanation: true,
            format: true,
            answers: {
              orderBy: { order: "asc" },
              select: { id: true, text: true, isCorrect: true },
            },
          },
        },
      },
    }),
    prisma.topic.findMany({
      where: { level: 0 },
      select: { code: true, title: true },
    }),
  ]);

  const domainTitle = new Map(domains.map((d) => [d.code, d.title]));

  // Per-domain rollup.
  const perDomain = new Map<
    string,
    { code: string; total: number; correct: number }
  >();
  for (const a of attempts) {
    const code = domainCodeOf(a.topic?.code);
    const row = perDomain.get(code) ?? { code, total: 0, correct: 0 };
    row.total += 1;
    row.correct += a.isCorrect ? 1 : 0;
    perDomain.set(code, row);
  }
  const domainRows = [...perDomain.values()].sort((a, b) =>
    a.code.localeCompare(b.code)
  );

  const scorePct = session.scorePct ?? 0;
  const passed = session.passed ?? false;

  return (
    <>
      <PageHeader
        title="Exam results"
        subtitle={`${session.correctCount ?? 0} of ${session.totalQuestions ?? 0} correct`}
        actions={
          <Link
            href="/exam"
            className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            New exam
          </Link>
        }
      />

      {/* Score summary */}
      <Card className="mb-8 flex flex-col items-center gap-3 py-8 text-center">
        <div
          className={`flex h-28 w-28 flex-col items-center justify-center rounded-full border-4 ${
            passed ? "border-success text-success" : "border-danger text-danger"
          }`}
        >
          <span className="text-3xl font-bold">{Math.round(scorePct)}%</span>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-sm font-semibold ${
            passed
              ? "bg-success/15 text-success"
              : "bg-danger/15 text-danger"
          }`}
        >
          {passed ? "Passed" : "Not passed"}
        </span>
        <p className="text-xs text-muted-foreground">Pass mark 80%</p>
      </Card>

      {/* Per-domain breakdown */}
      <section className="mb-8">
        <h2 className="mb-4 text-lg font-semibold text-foreground">By domain</h2>
        <div className="grid gap-3">
          {domainRows.map((d) => {
            const pct = d.total > 0 ? Math.round((d.correct / d.total) * 100) : 0;
            const colorVar = `--domain-${domainIndex(d.code)}`;
            return (
              <Card key={d.code} className="flex items-center gap-4">
                <div className="min-w-0 flex-1">
                  <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                    <span className="truncate font-medium text-foreground">
                      {d.code} · {domainTitle.get(d.code) ?? "Mixed"}
                    </span>
                    <span className="shrink-0 text-muted-foreground">
                      {d.correct}/{d.total} · {pct}%
                    </span>
                  </div>
                  <ProgressBar value={pct} colorVar={colorVar} />
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Question review */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-foreground">Review</h2>
        <div className="flex flex-col gap-4">
          {attempts.map((a, i) => {
            const selected: string[] = a.selectedAnswerIdsJson
              ? (JSON.parse(a.selectedAnswerIdsJson) as string[])
              : [];
            return (
              <Card key={i}>
                <div className="mb-3 flex items-start justify-between gap-3">
                  <p className="text-sm font-medium text-foreground">
                    {i + 1}. {a.question.prompt}
                  </p>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${
                      a.isCorrect
                        ? "bg-success/15 text-success"
                        : "bg-danger/15 text-danger"
                    }`}
                  >
                    {a.isCorrect ? "Correct" : "Incorrect"}
                  </span>
                </div>

                <ul className="flex flex-col gap-1.5">
                  {a.question.answers.map((opt, oi) => {
                    const isCorrect = opt.isCorrect;
                    const isChosen = selected.includes(opt.id);
                    let cls = "border-border text-muted-foreground";
                    if (isCorrect) cls = "border-success/50 bg-success/10 text-foreground";
                    else if (isChosen) cls = "border-danger/50 bg-danger/10 text-foreground";
                    return (
                      <li
                        key={opt.id}
                        className={`flex items-center gap-2 rounded-md border px-3 py-2 text-sm ${cls}`}
                      >
                        <span className="font-semibold">{LETTERS[oi]}</span>
                        <span className="flex-1">{opt.text}</span>
                        {isCorrect && (
                          <span className="text-xs font-medium text-success">
                            Correct
                          </span>
                        )}
                        {!isCorrect && isChosen && (
                          <span className="text-xs font-medium text-danger">
                            Your answer
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>

                {a.question.explanation && (
                  <p className="mt-3 rounded-md bg-muted p-3 text-sm text-muted-foreground">
                    {a.question.explanation}
                  </p>
                )}
              </Card>
            );
          })}
        </div>
      </section>
    </>
  );
}
