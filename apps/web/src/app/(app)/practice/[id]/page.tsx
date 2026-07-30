import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { getPracticeForRunner } from "@/lib/practice/service";
import { PracticeRunner } from "@/components/practice/practice-runner";

export const dynamic = "force-dynamic";

export default async function PracticeRunnerPage({
  params,
}: {
  params: { id: string };
}) {
  const user = await getCurrentUser();
  if (!user) return null;

  const data = await getPracticeForRunner(user.id, params.id);
  if (!data) redirect("/practice");

  return <PracticeRunner data={data} />;
}
