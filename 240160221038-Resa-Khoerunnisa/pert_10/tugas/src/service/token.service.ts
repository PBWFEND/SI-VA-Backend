
/**
 * Pertemuan 10 — Service Token JWT.
 * Digunakan untuk membuat dan memverifikasi token JWT pengguna.
 * Token menyimpan ID pengguna dan role untuk kebutuhan authorization.
 */

import jwt from "jsonwebtoken";

/** Data pengguna yang disimpan dalam token. */
export type KlaimToken = {
  sub: number;
  role: string;
};

/** Mengambil secret dari file environment. */
const ambilSecret = (): string => {
  const secret = process.env.JWT_SECRET;

  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error(
      "JWT_SECRET harus berisi secret acak minimal 32 byte"
    );
  }

  return secret;
};

/** Secret digunakan untuk membuat dan memverifikasi token. */
const JWT_SECRET = ambilSecret();

/** Membuat access token dengan masa berlaku 15 menit. */
export const buatToken = (klaim: KlaimToken): string => {
  const expiresIn = (process.env.JWT_EXPIRES_IN ??
    "15m") as jwt.SignOptions["expiresIn"];

  return jwt.sign(
    {
      sub: klaim.sub,
      role: klaim.role,
    },
    JWT_SECRET,
    {
      algorithm: "HS256",
      expiresIn,
    }
  );
};

/** Memverifikasi token dan mengambil klaim pengguna. */
export const verifikasiToken = (
  token: string
): KlaimToken | null => {
  try {
    const hasil = jwt.verify(token, JWT_SECRET, {
      algorithms: ["HS256"],
    });

    if (typeof hasil === "string") {
      return null;
    }

    const sub =
      typeof hasil.sub === "number" ? hasil.sub : undefined;

    const role =
      typeof hasil.role === "string" ? hasil.role : undefined;

    if (sub === undefined || role === undefined) {
      return null;
    }

    return { sub, role };
  } catch {
    return null;
  }
};
