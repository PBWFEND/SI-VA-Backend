/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
 * Kelas : SI-VA
 */

import jwt from "jsonwebtoken";

const RAHASIA = process.env.JWT_SECRET ?? "dev-rahasia-ruanglab-kampus-240160221024";

export type PayloadToken = { sub: string; email: string; role: "ADMIN" | "MAHASISWA" };

export const buatToken = (payload: PayloadToken): string =>
  jwt.sign(payload, RAHASIA, { algorithm: "HS256", expiresIn: "1h" });

export const verifikasiToken = (token: string): PayloadToken =>
  jwt.verify(token, RAHASIA, { algorithms: ["HS256"] }) as PayloadToken;
