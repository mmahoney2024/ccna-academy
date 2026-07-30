import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth/session";
import { startExam } from "@/lib/exam/service";

const schema = z.object({
  count: z.number().int().min(1).max(100),
  domainCodes: z.array(z.string()).optional(),
});

export async function POST(req: Request) {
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

  const exam = await startExam({
    userId: user.id,
    count: parsed.data.count,
    domainCodes: parsed.data.domainCodes,
  });

  if (exam.questions.length === 0) {
    return NextResponse.json(
      { error: "No questions available for that selection." },
      { status: 409 }
    );
  }

  return NextResponse.json(exam, { status: 201 });
}
