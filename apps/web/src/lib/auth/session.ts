import "server-only";
import { cookies } from "next/headers";
import {
  generateSessionToken,
  hashSessionToken,
  isSessionActive,
  sessionExpiry,
} from "@ccna/core/auth";
import { prisma } from "../db";
import { SESSION_COOKIE } from "./cookies";

export interface SessionUser {
  id: string;
  email: string;
  displayName: string | null;
  role: string;
}

export interface CreatedSession {
  token: string;
  expiresAt: Date;
}

/**
 * Create a session row for a user and return the raw token to set as a cookie.
 * Only the token's hash is persisted.
 */
export async function createSession(
  userId: string,
  meta: { ipAddress?: string | null; userAgent?: string | null } = {}
): Promise<CreatedSession> {
  const token = generateSessionToken();
  const expiresAt = sessionExpiry();
  await prisma.session.create({
    data: {
      userId,
      hashedToken: hashSessionToken(token),
      expiresAt,
      ipAddress: meta.ipAddress ?? null,
      userAgent: meta.userAgent ?? null,
    },
  });
  return { token, expiresAt };
}

/**
 * Resolve a raw session token to its user, or null if unknown/expired. Expired
 * sessions are deleted on encounter (lazy pruning).
 */
export async function validateSessionToken(
  token: string
): Promise<SessionUser | null> {
  if (!token) return null;
  const hashedToken = hashSessionToken(token);
  const session = await prisma.session.findUnique({
    where: { hashedToken },
    include: {
      user: {
        select: { id: true, email: true, displayName: true, role: true },
      },
    },
  });
  if (!session) return null;

  if (!isSessionActive(session.expiresAt)) {
    await prisma.session.delete({ where: { id: session.id } }).catch(() => {});
    return null;
  }
  return session.user;
}

/** Delete a session by its raw token (logout). Safe if already gone. */
export async function invalidateSessionToken(token: string): Promise<void> {
  if (!token) return;
  await prisma.session
    .deleteMany({ where: { hashedToken: hashSessionToken(token) } })
    .catch(() => {});
}

/**
 * Read the current user from the request's session cookie. Returns null if
 * unauthenticated. Usable from Server Components and Route Handlers.
 */
export async function getCurrentUser(): Promise<SessionUser | null> {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return validateSessionToken(token);
}
