import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { startMistakesPractice } from "@/lib/practice/service";

export async function POST() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const practice = await startMistakesPractice(user.id);
  if (!practice) {
    return NextResponse.json(
      { error: "No mistakes to review right now." },
      { status: 409 }
    );
  }
  return NextResponse.json({ sessionId: practice.sessionId }, { status: 201 });
}
