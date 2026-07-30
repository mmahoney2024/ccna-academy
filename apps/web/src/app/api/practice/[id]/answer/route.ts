import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth/session";
import { answerPractice } from "@/lib/practice/service";

const schema = z.object({
  questionId: z.string().min(1),
  selectedIds: z.array(z.string()),
});

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const result = await answerPractice({
    userId: user.id,
    sessionId: params.id,
    questionId: parsed.data.questionId,
    selectedIds: parsed.data.selectedIds,
  });

  if (!result) {
    return NextResponse.json({ error: "Practice not found" }, { status: 404 });
  }
  return NextResponse.json(result);
}
