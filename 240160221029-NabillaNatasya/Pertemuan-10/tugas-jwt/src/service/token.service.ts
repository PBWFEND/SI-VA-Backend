/**
 * Pertemuan 10 — Service token JWT.
 * Tujuan: memusatkan pembuatan dan verifikasi JWT serta memvalidasi JWT_SECRET
 *         dari environment saat aplikasi dimulai (fail-fast jika kosong atau < 32 byte).
 */

import jwt from "jsonwebtoken";

export type KlaimToken = {
  sub: number;
  role: string;
};

/** Menolak secret kosong atau terlalu pendek agar signature tidak mudah ditebak. */
export const ambilSecret = (): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error("JWT_SECRET harus berisi secret acak minimal 32 byte");
  }
  return secret;
};

const JWT_SECRET = ambilSecret();

/** Membuat access token berisi klaim id dan role dengan masa berlaku dari environment. */
export const buatToken = (
  klaim: KlaimToken,
  expiresInOverride?: jwt.SignOptions["expiresIn"]
): string => {
  const expiresIn = (expiresInOverride ?? process.env.JWT_EXPIRES_IN ?? "15m") as jwt.SignOptions["expiresIn"];
  return jwt.sign({ sub: klaim.sub, role: klaim.role }, JWT_SECRET, {
    algorithm: "HS256",
    expiresIn,
  });
};

/** Memverifikasi signature dan masa berlaku token. Mengembalikan null bila rusak/kedaluwarsa. */
export const verifikasiToken = (token: string): KlaimToken | null => {
  try {
    const hasil = jwt.verify(token, JWT_SECRET, { algorithms: ["HS256"] });
    if (typeof hasil === "string") {
      return null;
    }

    const sub = typeof hasil.sub === "number" ? hasil.sub : undefined;
    const role = typeof hasil.role === "string" ? hasil.role : undefined;
    if (sub === undefined || role === undefined) {
      return null;
    }

    return { sub, role };
  } catch {
    return null;
  }
};

