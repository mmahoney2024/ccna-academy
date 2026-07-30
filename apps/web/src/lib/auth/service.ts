import "server-only";
import {
  hashPassword,
  validateCredentials,
  verifyPassword,
} from "@ccna/core/auth";
import { prisma } from "../db";
import type { SessionUser } from "./session";

export type AuthResult =
  | { ok: true; user: SessionUser }
  | { ok: false; errors: string[] };

/**
 * Register a new local-credentials user. Creates the User (with password hash)
 * and a linked "credentials" Account in one transaction so OAuth providers can
 * be added to the same user later without schema changes.
 */
export async function registerUser(input: {
  email: string;
  password: string;
  displayName?: string;
}): Promise<AuthResult> {
  const validated = validateCredentials(input);
  if (!validated.ok) return { ok: false, errors: validated.errors };
  const { email, password } = validated.value;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { ok: false, errors: ["An account with that email already exists."] };
  }

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({
    data: {
      email,
      displayName: input.displayName?.trim() || null,
      passwordHash,
      accounts: {
        create: {
          provider: "credentials",
          providerAccountId: email,
          type: "credentials",
        },
      },
      settings: { create: {} },
    },
    select: { id: true, email: true, displayName: true, role: true },
  });

  return { ok: true, user };
}

/**
 * Verify email/password credentials. Runs a hash comparison even when the user
 * is not found, to avoid leaking account existence via response timing.
 */
export async function loginUser(input: {
  email: string;
  password: string;
}): Promise<AuthResult> {
  const validated = validateCredentials(input);
  // Don't reveal which field failed on login — respond generically.
  if (!validated.ok) {
    return { ok: false, errors: ["Invalid email or password."] };
  }
  const { email, password } = validated.value;

  const user = await prisma.user.findUnique({ where: { email } });

  // Dummy hash keeps timing consistent for unknown emails.
  const storedHash =
    user?.passwordHash ??
    "scrypt$16384$8$1$00000000000000000000000000000000$00";
  const valid = await verifyPassword(password, storedHash);

  if (!user || !user.passwordHash || !valid) {
    return { ok: false, errors: ["Invalid email or password."] };
  }

  return {
    ok: true,
    user: {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      role: user.role,
    },
  };
}
