/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

import jwt from "jsonwebtoken";

const RAHASIA = process.env.JWT_SECRET ?? "dev-rahasia-saranakampus-240160221016";

export type PayloadToken = { sub: string; email: string; role: "ADMIN" | "MAHASISWA" };

export const buatToken = (payload: PayloadToken): string =>
  jwt.sign(payload, RAHASIA, { algorithm: "HS256", expiresIn: "1h" });

export const verifikasiToken = (token: string): PayloadToken =>
  jwt.verify(token, RAHASIA, { algorithms: ["HS256"] }) as PayloadToken;
