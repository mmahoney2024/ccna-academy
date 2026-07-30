import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { seedStarterDeck } from "@/lib/flashcards/service";

export async function POST() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const added = await seedStarterDeck(user.id);
  return NextResponse.json({ added }, { status: 201 });
}
