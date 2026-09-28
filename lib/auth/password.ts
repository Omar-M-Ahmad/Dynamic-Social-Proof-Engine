// =============================================================================
// Password hashing.
//
// Uses Node's built-in scrypt (memory-hard KDF, OWASP-approved) so we add zero
// third-party dependencies to the auth path. Stored format is self-describing:
//
//   scrypt$<N>$<r>$<p>$<saltHex>$<hashHex>
//
// Embedding the cost parameters lets us raise them later and still verify
// (and transparently re-hash) legacy rows.
// =============================================================================

import { randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from "node:crypto";

const KEY_LENGTH = 64;
const SALT_LENGTH = 16;
const COST = { N: 16384, r: 8, p: 1 } as const;

/** Promise wrapper — Node's promisify() loses the `options` overload typing. */
function deriveKey(password: string, salt: Buffer, options: ScryptOptions): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, KEY_LENGTH, options, (error, derivedKey) => {
      if (error) reject(error);
      else resolve(derivedKey);
    });
  });
}

/** Hashes a plaintext password with a fresh random salt. */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_LENGTH);
  const derived = await deriveKey(password, salt, COST);
  return ["scrypt", COST.N, COST.r, COST.p, salt.toString("hex"), derived.toString("hex")].join("$");
}

/**
 * Verifies a plaintext password against a stored hash.
 * Uses a constant-time comparison; malformed hashes simply return false.
 */
export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const [scheme, n, r, p, saltHex, hashHex] = storedHash.split("$");
  if (scheme !== "scrypt" || !n || !r || !p || !saltHex || !hashHex) return false;

  const expected = Buffer.from(hashHex, "hex");
  const derived = await deriveKey(password, Buffer.from(saltHex, "hex"), {
    N: Number(n),
    r: Number(r),
    p: Number(p),
  });

  return derived.length === expected.length && timingSafeEqual(derived, expected);
}

/**
 * Hash used to burn equal CPU time when an email does not exist, so response
 * timing can't be used to enumerate registered accounts.
 */
export const DUMMY_PASSWORD_HASH =
  "scrypt$16384$8$1$00000000000000000000000000000000$" + "00".repeat(KEY_LENGTH);
