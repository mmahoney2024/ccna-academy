import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { getExamForRunner } from "@/lib/exam/service";
import { ExamRunner } from "@/components/exam/exam-runner";

export const dynamic = "force-dynamic";

export default async function ExamRunnerPage({
  params,
}: {
  params: { id: string };
}) {
  const user = await getCurrentUser();
  if (!user) return null;

  const exam = await getExamForRunner(user.id, params.id);
  // Not in progress (completed, or unknown) → send to results, which 404s if
  // the session truly doesn't exist for this user.
  if (!exam) redirect(`/exam/${params.id}/results`);

  return <ExamRunner exam={exam} />;
}
