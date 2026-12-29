import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCallback);

/**
 * Meng-hash kata sandi secara asinkron menggunakan scrypt + random salt 16 byte.
 * Format tersimpan: scrypt$<saltHex>$<derivedKeyHex> (pola aman Pertemuan 9).
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const derivedKey = (await scrypt(password, salt, 64)) as Buffer;
  return `scrypt$${salt.toString("hex")}$${derivedKey.toString("hex")}`;
}

/**
 * Memverifikasi kata sandi terhadap hash scrypt menggunakan timingSafeEqual
 * untuk mencegah timing attack.
 */
export async function verifyPassword(
  password: string,
  storedHash: string
): Promise<boolean> {
  try {
    const parts = storedHash.split("$");
    if (parts.length !== 3 || parts[0] !== "scrypt" || !parts[1] || !parts[2]) {
      return false;
    }
    const salt = Buffer.from(parts[1], "hex");
    const storedDerivedKey = Buffer.from(parts[2], "hex");
    const calculatedKey = (await scrypt(
      password,
      salt,
      storedDerivedKey.length
    )) as Buffer;

    if (storedDerivedKey.length !== calculatedKey.length) {
      return false;
    }
    return timingSafeEqual(storedDerivedKey, calculatedKey);
  } catch {
    return false;
  }
}
