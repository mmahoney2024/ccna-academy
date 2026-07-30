import { type NextRequest, NextResponse } from "next/server";
import { loginUser } from "@/lib/auth/service";
import { createSession } from "@/lib/auth/session";
import { SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth/cookies";
import { loginSchema } from "@/lib/auth/schemas";

export async function POST(req: NextRequest) {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ errors: ["Invalid request body."] }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { errors: ["Invalid email or password."] },
      { status: 400 }
    );
  }

  const result = await loginUser(parsed.data);
  if (!result.ok) {
    return NextResponse.json({ errors: result.errors }, { status: 401 });
  }

  const { token, expiresAt } = await createSession(result.user.id, {
    ipAddress: req.headers.get("x-forwarded-for"),
    userAgent: req.headers.get("user-agent"),
  });

  const res = NextResponse.json({ user: result.user });
  res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions(expiresAt));
  return res;
}
