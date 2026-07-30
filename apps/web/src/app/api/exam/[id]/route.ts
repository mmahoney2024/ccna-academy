import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { getExamForRunner } from "@/lib/exam/service";

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const exam = await getExamForRunner(user.id, params.id);
  if (!exam) {
    return NextResponse.json({ error: "Exam not found" }, { status: 404 });
  }
  return NextResponse.json(exam);
}
