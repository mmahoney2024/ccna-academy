import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/ui";
import { PracticeSetup } from "@/components/practice/practice-setup";

export const dynamic = "force-dynamic";

export default async function PracticePage() {
  const domains = await prisma.topic.findMany({
    where: { level: 0 },
    orderBy: { order: "asc" },
    select: { code: true, title: true },
  });

  return (
    <>
      <PageHeader
        title="Practice"
        subtitle="Adaptive question sets with instant feedback."
      />
      <PracticeSetup domains={domains} />
    </>
  );
}
