/**
 * LATIHAN INDIVIDU PERTEMUAN 9
 * Implementasi tanpa import node:crypto, node:util, atau Buffer.
 * Menggunakan Web Crypto API (tersedia pada Node.js modern).
 */

export interface ValidationResult {
  valid: boolean;
  message?: string;
}

export const isValidNIM = (nim: unknown): ValidationResult => {
  if (typeof nim !== "string") {
    return { valid: false, message: "NIM harus berupa teks (string)" };
  }

  const cleanNIM = nim.trim();

  if (cleanNIM.length < 8 || cleanNIM.length > 20) {
    return {
      valid: false,
      message: "Panjang NIM harus antara 8 hingga 20 digit",
    };
  }

  if (!/^\d+$/.test(cleanNIM)) {
    return {
      valid: false,
      message: "NIM hanya boleh terdiri dari angka 0-9",
    };
  }

  return { valid: true };
};

const toHex = (bytes: Uint8Array<ArrayBuffer>): string =>
  Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");

const fromHex = (hex: string): Uint8Array<ArrayBuffer> | null => {
  if (hex.length % 2 !== 0 || !/^[0-9a-f]*$/i.test(hex)) {
    return null;
  }

  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
};

const constantTimeEqual = (
  a: Uint8Array<ArrayBuffer>,
  b: Uint8Array<ArrayBuffer>
): boolean => {
  if (a.length !== b.length) {
    return false;
  }

  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
};

const derivePasswordHash = async (
  password: string,
  salt: Uint8Array<ArrayBuffer>,
  iterations = 120_000
): Promise<Uint8Array<ArrayBuffer>> => {
  const encoder = new TextEncoder();
  const passwordBytes = encoder.encode(password);

  const key = await globalThis.crypto.subtle.importKey(
    "raw",
    passwordBytes,
    "PBKDF2",
    false,
    ["deriveBits"]
  );

  const derivedBits = await globalThis.crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt,
      iterations,
      hash: "SHA-256",
    },
    key,
    256
  );

  return new Uint8Array(derivedBits);
};

/**
 * Membuat salt acak dan hash password dengan PBKDF2-SHA256.
 * Format: pbkdf2$jumlahIterasi$saltHex$hashHex
 */
export const hashPassword = async (password: string): Promise<string> => {
  if (typeof password !== "string" || password.length < 8) {
    throw new Error("Password minimal harus 8 karakter");
  }

  const salt = globalThis.crypto.getRandomValues(new Uint8Array(16));
  const derivedKey = await derivePasswordHash(password, salt);

  return `pbkdf2$120000$${toHex(salt)}$${toHex(derivedKey)}`;
};

/**
 * Memverifikasi password terhadap hash yang tersimpan.
 */
export const verifyPassword = async (
  password: string,
  storedHash: string
): Promise<boolean> => {
  if (typeof password !== "string" || typeof storedHash !== "string") {
    return false;
  }

  const parts = storedHash.split("$");
  if (parts.length !== 4) {
    return false;
  }

  const [algorithm, iterationsText, saltHex, expectedHashHex] = parts;
  if (algorithm !== "pbkdf2") {
    return false;
  }

  const iterations = Number.parseInt(iterationsText, 10);
  if (
    !Number.isInteger(iterations) ||
    iterations <= 0 ||
    String(iterations) !== iterationsText
  ) {
    return false;
  }

  const salt = fromHex(saltHex);
  const expectedHash = fromHex(expectedHashHex);
  if (!salt || !expectedHash || salt.length === 0 || expectedHash.length === 0) {
    return false;
  }

  const derivedKey = await derivePasswordHash(password, salt, iterations);
  return constantTimeEqual(derivedKey, expectedHash);
};