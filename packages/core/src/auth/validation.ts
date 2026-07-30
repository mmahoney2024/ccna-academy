/**
 * Auth input validation and policy. Framework-free and dependency-free so it
 * can run in the browser, on the server, and in unit tests unchanged. The web
 * layer may wrap these in zod schemas for request parsing, but the rules of
 * record live here.
 */

/** Minimum password length. */
export const PASSWORD_MIN_LENGTH = 8;
/** Maximum password length (guards against scrypt DoS via huge inputs). */
export const PASSWORD_MAX_LENGTH = 200;

/** Normalize an email for storage and comparison (trim + lowercase). */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/**
 * Pragmatic email validation: non-empty local part, single @, a dotted domain,
 * no whitespace. Not RFC 5322-exhaustive by design — deliverability is proven
 * by sending, not by regex.
 */
export function isValidEmail(email: string): boolean {
  const value = email.trim();
  if (value.length === 0 || value.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

/**
 * Return a list of human-readable problems with a candidate password. An empty
 * array means the password satisfies the policy.
 */
export function validatePassword(password: string): string[] {
  const problems: string[] = [];
  if (password.length < PASSWORD_MIN_LENGTH) {
    problems.push(`Password must be at least ${PASSWORD_MIN_LENGTH} characters.`);
  }
  if (password.length > PASSWORD_MAX_LENGTH) {
    problems.push(`Password must be at most ${PASSWORD_MAX_LENGTH} characters.`);
  }
  if (!/[a-z]/i.test(password)) {
    problems.push("Password must contain at least one letter.");
  }
  if (!/\d/.test(password)) {
    problems.push("Password must contain at least one number.");
  }
  return problems;
}

export interface CredentialsInput {
  email: string;
  password: string;
}

export type ValidationResult<T> =
  | { ok: true; value: T }
  | { ok: false; errors: string[] };

/** Validate and normalize registration/login credentials. */
export function validateCredentials(input: {
  email: string;
  password: string;
}): ValidationResult<CredentialsInput> {
  const errors: string[] = [];
  const email = normalizeEmail(input.email ?? "");
  if (!isValidEmail(email)) errors.push("Enter a valid email address.");
  errors.push(...validatePassword(input.password ?? ""));

  if (errors.length > 0) return { ok: false, errors };
  return { ok: true, value: { email, password: input.password } };
}
