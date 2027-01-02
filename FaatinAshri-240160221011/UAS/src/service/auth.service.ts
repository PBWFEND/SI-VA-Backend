/**
 * Service autentikasi: register, login, dan pembuatan token JWT.
 */

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { ambilDb } from "./db.ts";
import { ambilKonfigurasi } from "../config/env.ts";
import { conflictError, unauthorizedError } from "../errors/app-error.ts";
import type { DataLogin, DataRegister } from "../validation/auth.validation.ts";

type UserRow = {
  id: number;
  nama: string;
  email: string;
  password_hash: string;
  role: "admin" | "anggota";
  created_at: string;
};

export type UserAman = {
  id: number;
  nama: string;
  email: string;
  role: "admin" | "anggota";
  createdAt: string;
};

const keUserAman = (row: UserRow): UserAman => ({
  id: row.id,
  nama: row.nama,
  email: row.email,
  role: row.role,
  createdAt: row.created_at,
});

const buatToken = (user: UserAman): string => {
  const konfigurasi = ambilKonfigurasi();
  const payload = { sub: user.id, email: user.email, role: user.role };
  // jsonwebtoken typing accepts expiresIn as string | number
  return jwt.sign(payload, konfigurasi.jwtSecret, { expiresIn: konfigurasi.jwtExpiresIn as jwt.SignOptions["expiresIn"] });
};

export const registerUser = (data: DataRegister): { user: UserAman; token: string } => {
  const db = ambilDb();
  const ada = db.prepare("SELECT id FROM users WHERE email = ?").get(data.email) as { id: number } | undefined;
  if (ada) throw conflictError("Email sudah terdaftar");

  // User pertama otomatis jadi admin agar sistem bisa digunakan.
  const jumlah = db.prepare("SELECT COUNT(*) as total FROM users").get() as { total: number };
  const role: "admin" | "anggota" = jumlah.total === 0 ? "admin" : "anggota";

  const hash = bcrypt.hashSync(data.password, 10);
  const info = db
    .prepare("INSERT INTO users (nama, email, password_hash, role) VALUES (?, ?, ?, ?)")
    .run(data.nama, data.email, hash, role);

  const row = db.prepare("SELECT * FROM users WHERE id = ?").get(Number(info.lastInsertRowid)) as UserRow;
  const user = keUserAman(row);
  return { user, token: buatToken(user) };
};

export const loginUser = (data: DataLogin): { user: UserAman; token: string } => {
  const db = ambilDb();
  const row = db.prepare("SELECT * FROM users WHERE email = ?").get(data.email) as UserRow | undefined;
  if (!row) throw unauthorizedError("Email atau password salah");

  const cocok = bcrypt.compareSync(data.password, row.password_hash);
  if (!cocok) throw unauthorizedError("Email atau password salah");

  const user = keUserAman(row);
  return { user, token: buatToken(user) };
};

export const ambilUserById = (id: number): UserAman | null => {
  const db = ambilDb();
  const row = db.prepare("SELECT * FROM users WHERE id = ?").get(id) as UserRow | undefined;
  return row ? keUserAman(row) : null;
};
