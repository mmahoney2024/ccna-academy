import {
  randomBytes,
  scrypt,
  timingSafeEqual,
  type ScryptOptions,
} from "node:crypto";

/**
 * Promise wrapper around scrypt. Written by hand rather than promisify() so the
 * options-bearing overload is preserved through the type system.
 */
function scryptAsync(
  password: string | Buffer,
  salt: string | Buffer,
  keylen: number,
  options: ScryptOptions
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, keylen, options, (err, derivedKey) => {
      if (err) reject(err);
      else resolve(derivedKey);
    });
  });
}

/**
 * scrypt cost parameters. N (CPU/memory cost) must be a power of two.
 * Memory used ≈ 128 * N * r bytes ≈ 16 MB here, within Node's 32 MB default
 * scrypt maxmem. Encoded into each hash so parameters can be raised later
 * without invalidating existing hashes.
 */
const SCRYPT = { N: 16384, r: 8, p: 1 } as const;
const KEY_LENGTH = 64;
const SALT_BYTES = 16;
const PREFIX = "scrypt";

/**
 * Hash a plaintext password for storage. Returns a self-describing string:
 * `scrypt$N$r$p$saltHex$hashHex`. Passwords are NFKC-normalized so visually
 * identical Unicode inputs hash consistently across platforms.
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_BYTES);
  const derived = (await scryptAsync(
    password.normalize("NFKC"),
    salt,
    KEY_LENGTH,
    { N: SCRYPT.N, r: SCRYPT.r, p: SCRYPT.p }
  )) as Buffer;

  return [
    PREFIX,
    SCRYPT.N,
    SCRYPT.r,
    SCRYPT.p,
    salt.toString("hex"),
    derived.toString("hex"),
  ].join("$");
}

/**
 * Verify a plaintext password against a stored hash produced by
 * {@link hashPassword}. Uses a constant-time comparison. Returns false on any
 * malformed input rather than throwing.
 */
export async function verifyPassword(
  password: string,
  stored: string
): Promise<boolean> {
  const parts = stored.split("$");
  if (parts.length !== 6 || parts[0] !== PREFIX) return false;

  const [, nStr, rStr, pStr, saltHex, hashHex] = parts;
  const N = Number(nStr);
  const r = Number(rStr);
  const p = Number(pStr);
  if (!Number.isInteger(N) || !Number.isInteger(r) || !Number.isInteger(p)) {
    return false;
  }

  let expected: Buffer;
  let salt: Buffer;
  try {
    expected = Buffer.from(hashHex, "hex");
    salt = Buffer.from(saltHex, "hex");
  } catch {
    return false;
  }
  if (expected.length === 0 || salt.length === 0) return false;

  const derived = (await scryptAsync(
    password.normalize("NFKC"),
    salt,
    expected.length,
    { N, r, p }
  )) as Buffer;

  if (derived.length !== expected.length) return false;
  return timingSafeEqual(derived, expected);
}
