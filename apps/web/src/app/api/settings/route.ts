import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";

const patchSchema = z
  .object({
    theme: z.enum(["light", "dark", "system"]).optional(),
    reducedMotion: z.boolean().optional(),
    cliHintsEnabled: z.boolean().optional(),
    dailyGoal: z.number().int().min(1).max(500).optional(),
  })
  .strict();

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const parsed = patchSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid settings" }, { status: 400 });
  }

  const settings = await prisma.settings.upsert({
    where: { userId: user.id },
    create: { userId: user.id, ...parsed.data },
    update: parsed.data,
    select: {
      theme: true,
      reducedMotion: true,
      cliHintsEnabled: true,
      dailyGoal: true,
    },
  });

  return NextResponse.json({ settings });
}
