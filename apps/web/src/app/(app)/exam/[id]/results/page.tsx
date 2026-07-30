import Link from "next/link";
import { notFound } from "next/navigation";
import { renderGenerated } from "@ccna/core/question-engine";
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

interface ReviewOption {
  id: string;
  text: string;
  isCorrect: boolean;
}
interface ReviewItem {
  prompt: string;
  explanation: string | null;
  options: ReviewOption[];
  selected: string[];
  isCorrect: boolean;
}

export default async function ExamResultsPage({
  params,
}: {
  params: { id: string };
}) {
  const user = await getCurrentUser();
  if (!user) return null;

  const session = await prisma.studySession.findFirst({
    where: {
      id: params.id,
      userId: user.id,
      mode: { in: ["EXAM", "PRACTICE", "DAILY20", "MISTAKES"] },
    },
    select: {
      mode: true,
      status: true,
      scorePct: true,
      correctCount: true,
      totalQuestions: true,
      passed: true,
    },
  });
  if (!session || session.status !== "COMPLETED") notFound();

  const isExam = session.mode === "EXAM";

  const [attempts, domains] = await Promise.all([
    prisma.attempt.findMany({
      where: { studySessionId: params.id },
      orderBy: { createdAt: "asc" },
      select: {
        isCorrect: true,
        selectedAnswerIdsJson: true,
        generatorSeed: true,
        topic: { select: { code: true } },
        question: {
          select: {
            prompt: true,
            explanation: true,
            kind: true,
            generatorKey: true,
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
  const perDomain = new Map<string, { code: string; total: number; correct: number }>();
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

  // Normalize each attempt into a reviewable item — generated questions are
  // re-rendered from their stored seed so we can show the exact instance.
  const items: ReviewItem[] = attempts.map((a) => {
    const selected: string[] = a.selectedAnswerIdsJson
      ? (JSON.parse(a.selectedAnswerIdsJson) as string[])
      : [];

    if (
      a.question.kind === "GENERATED" &&
      a.question.generatorKey &&
      a.generatorSeed
    ) {
      const rendered = renderGenerated(
        a.question.generatorKey,
        Number(a.generatorSeed)
      );
      return {
        prompt: rendered.prompt,
        explanation: rendered.explanation,
        options: rendered.options.map((o) => ({
          id: o.id,
          text: o.text,
          isCorrect: rendered.correctOptionIds.includes(o.id),
        })),
        selected,
        isCorrect: a.isCorrect,
      };
    }

    return {
      prompt: a.question.prompt,
      explanation: a.question.explanation,
      options: a.question.answers.map((o) => ({
        id: o.id,
        text: o.text,
        isCorrect: o.isCorrect,
      })),
      selected,
      isCorrect: a.isCorrect,
    };
  });

  const scorePct = session.scorePct ?? 0;
  const passed = session.passed ?? false;

  const titleByMode: Record<string, string> = {
    EXAM: "Exam results",
    PRACTICE: "Practice review",
    DAILY20: "Daily 20 review",
    MISTAKES: "Mistakes review",
  };
  const title = titleByMode[session.mode] ?? "Session review";
  const backHref = isExam ? "/exam" : "/history";
  const backLabel = isExam ? "New exam" : "Back to history";

  // Ring color: exam uses pass/fail; other modes use a neutral score threshold.
  const ringGood = isExam ? passed : scorePct >= 80;

  return (
    <>
      <PageHeader
        title={title}
        subtitle={`${session.correctCount ?? 0} of ${session.totalQuestions ?? 0} correct`}
        actions={
          <Link
            href={backHref}
            className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {backLabel}
          </Link>
        }
      />

      <Card className="mb-8 flex flex-col items-center gap-3 py-8 text-center">
        <div
          className={`flex h-28 w-28 flex-col items-center justify-center rounded-full border-4 ${
            ringGood ? "border-success text-success" : "border-danger text-danger"
          }`}
        >
          <span className="text-3xl font-bold">{Math.round(scorePct)}%</span>
        </div>
        {isExam ? (
          <>
            <span
              className={`rounded-full px-3 py-1 text-sm font-semibold ${
                passed ? "bg-success/15 text-success" : "bg-danger/15 text-danger"
              }`}
            >
              {passed ? "Passed" : "Not passed"}
            </span>
            <p className="text-xs text-muted-foreground">Pass mark 80%</p>
          </>
        ) : (
          <p className="text-xs text-muted-foreground">
            {session.correctCount ?? 0} correct · {(session.totalQuestions ?? 0) - (session.correctCount ?? 0)} to revisit
          </p>
        )}
      </Card>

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

      <section>
        <h2 className="mb-4 text-lg font-semibold text-foreground">Review</h2>
        <div className="flex flex-col gap-4">
          {items.map((item, i) => (
            <Card key={i}>
              <div className="mb-3 flex items-start justify-between gap-3">
                <p className="text-sm font-medium text-foreground">
                  {i + 1}. {item.prompt}
                </p>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${
                    item.isCorrect
                      ? "bg-success/15 text-success"
                      : "bg-danger/15 text-danger"
                  }`}
                >
                  {item.isCorrect ? "Correct" : "Incorrect"}
                </span>
              </div>

              <ul className="flex flex-col gap-1.5">
                {item.options.map((opt, oi) => {
                  const isChosen = item.selected.includes(opt.id);
                  let cls = "border-border text-muted-foreground";
                  if (opt.isCorrect) cls = "border-success/50 bg-success/10 text-foreground";
                  else if (isChosen) cls = "border-danger/50 bg-danger/10 text-foreground";
                  return (
                    <li
                      key={opt.id}
                      className={`flex items-center gap-2 rounded-md border px-3 py-2 text-sm ${cls}`}
                    >
                      <span className="font-semibold">{LETTERS[oi]}</span>
                      <span className="flex-1">{opt.text}</span>
                      {opt.isCorrect && (
                        <span className="text-xs font-medium text-success">Correct</span>
                      )}
                      {!opt.isCorrect && isChosen && (
                        <span className="text-xs font-medium text-danger">Your answer</span>
                      )}
                    </li>
                  );
                })}
              </ul>

              {item.explanation && (
                <p className="mt-3 rounded-md bg-muted p-3 text-sm text-muted-foreground">
                  {item.explanation}
                </p>
              )}
            </Card>
          ))}
        </div>
      </section>
    </>
  );
}
