import { createHash, randomBytes } from "node:crypto";

/** Session lifetime: 30 days. */
export const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30;

/**
 * Generate an opaque, URL-safe session token. This is the secret placed in the
 * client cookie; it is never stored server-side in raw form. 32 random bytes
 * (256 bits) of entropy.
 */
export function generateSessionToken(): string {
  return randomBytes(32).toString("base64url");
}

/**
 * Hash a session token for storage/lookup. SHA-256 is appropriate here (not a
 * password KDF) because the token is already high-entropy and random, so brute
 * force is infeasible regardless of hash speed.
 */
export function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/** Expiry timestamp for a session created at `from` (defaults to now). */
export function sessionExpiry(from: Date = new Date()): Date {
  return new Date(from.getTime() + SESSION_TTL_MS);
}

/** Whether a session with the given expiry is still valid at `now`. */
export function isSessionActive(expiresAt: Date, now: Date = new Date()): boolean {
  return expiresAt.getTime() > now.getTime();
}
