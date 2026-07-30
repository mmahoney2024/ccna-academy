import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/ui";
import { ExamSetup } from "@/components/exam/exam-setup";

export const dynamic = "force-dynamic";

export default async function ExamPage() {
  const domains = await prisma.topic.findMany({
    where: { level: 0 },
    orderBy: { order: "asc" },
    select: { code: true, title: true },
  });

  return (
    <>
      <PageHeader
        title="Exam"
        subtitle="Full-length, timed practice in a calm test-day interface."
      />
      <ExamSetup domains={domains} />
    </>
  );
}
