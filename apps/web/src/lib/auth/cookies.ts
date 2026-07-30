export const SESSION_COOKIE = "ccna_session";

/**
 * Cookie options for the session token. httpOnly (no JS access), Lax
 * SameSite (CSRF-resistant while allowing top-level navigation), and Secure in
 * production. Path is site-wide.
 */
export function sessionCookieOptions(expires: Date) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires,
  };
}

/** Options used to clear the session cookie on logout. */
export function clearedSessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  };
}
