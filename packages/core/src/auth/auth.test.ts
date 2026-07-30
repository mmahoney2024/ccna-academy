import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "./password.js";
import {
  generateSessionToken,
  hashSessionToken,
  isSessionActive,
  sessionExpiry,
  SESSION_TTL_MS,
} from "./tokens.js";
import {
  isValidEmail,
  normalizeEmail,
  validateCredentials,
  validatePassword,
} from "./validation.js";

describe("password hashing", () => {
  it("verifies a correct password", async () => {
    const hash = await hashPassword("correct horse battery");
    expect(await verifyPassword("correct horse battery", hash)).toBe(true);
  });

  it("rejects an incorrect password", async () => {
    const hash = await hashPassword("correct horse battery");
    expect(await verifyPassword("wrong password", hash)).toBe(false);
  });

  it("produces a unique salt per hash", async () => {
    const a = await hashPassword("samePassword1");
    const b = await hashPassword("samePassword1");
    expect(a).not.toEqual(b);
    expect(await verifyPassword("samePassword1", a)).toBe(true);
    expect(await verifyPassword("samePassword1", b)).toBe(true);
  });

  it("encodes the scrypt parameters", async () => {
    const hash = await hashPassword("whatever1");
    expect(hash.startsWith("scrypt$16384$8$1$")).toBe(true);
    expect(hash.split("$")).toHaveLength(6);
  });

  it("returns false for malformed stored hashes", async () => {
    expect(await verifyPassword("x", "")).toBe(false);
    expect(await verifyPassword("x", "not-a-hash")).toBe(false);
    expect(await verifyPassword("x", "bcrypt$1$2$3$4$5")).toBe(false);
  });

  it("normalizes equivalent Unicode passwords", async () => {
    // "é" as single code point vs. "e" + combining accent normalize equal.
    const composed = "cafépass1";
    const decomposed = "cafépass1";
    const hash = await hashPassword(composed);
    expect(await verifyPassword(decomposed, hash)).toBe(true);
  });
});

describe("session tokens", () => {
  it("generates distinct high-entropy tokens", () => {
    const a = generateSessionToken();
    const b = generateSessionToken();
    expect(a).not.toEqual(b);
    expect(a.length).toBeGreaterThanOrEqual(43); // 32 bytes base64url
  });

  it("hashes tokens deterministically", () => {
    const token = generateSessionToken();
    expect(hashSessionToken(token)).toEqual(hashSessionToken(token));
    expect(hashSessionToken(token)).not.toEqual(token);
    expect(hashSessionToken(token)).toHaveLength(64); // sha256 hex
  });

  it("computes expiry from the TTL", () => {
    const from = new Date("2026-01-01T00:00:00.000Z");
    expect(sessionExpiry(from).getTime()).toBe(from.getTime() + SESSION_TTL_MS);
  });

  it("detects active vs expired sessions", () => {
    const now = new Date("2026-01-01T00:00:00.000Z");
    expect(isSessionActive(new Date(now.getTime() + 1000), now)).toBe(true);
    expect(isSessionActive(new Date(now.getTime() - 1000), now)).toBe(false);
  });
});

describe("validation", () => {
  it("normalizes email", () => {
    expect(normalizeEmail("  User@Example.COM ")).toBe("user@example.com");
  });

  it("validates email shape", () => {
    expect(isValidEmail("a@b.co")).toBe(true);
    expect(isValidEmail("nope")).toBe(false);
    expect(isValidEmail("a@b")).toBe(false);
    expect(isValidEmail("a b@c.com")).toBe(false);
  });

  it("enforces the password policy", () => {
    expect(validatePassword("short1")).not.toHaveLength(0);
    expect(validatePassword("allletters")).not.toHaveLength(0); // no digit
    expect(validatePassword("12345678")).not.toHaveLength(0); // no letter
    expect(validatePassword("goodpass1")).toHaveLength(0);
  });

  it("validates and normalizes credentials together", () => {
    const ok = validateCredentials({ email: " A@B.CO ", password: "goodpass1" });
    expect(ok.ok).toBe(true);
    if (ok.ok) expect(ok.value.email).toBe("a@b.co");

    const bad = validateCredentials({ email: "x", password: "short" });
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.errors.length).toBeGreaterThan(0);
  });
});
