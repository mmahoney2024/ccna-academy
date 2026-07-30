import { type NextRequest, NextResponse } from "next/server";
import { invalidateSessionToken } from "@/lib/auth/session";
import { SESSION_COOKIE, clearedSessionCookieOptions } from "@/lib/auth/cookies";

export async function POST(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (token) await invalidateSessionToken(token);

  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, "", clearedSessionCookieOptions());
  return res;
}
