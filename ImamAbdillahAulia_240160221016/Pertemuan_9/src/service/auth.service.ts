/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

type Akun = { id: number; nama: string; email: string; passwordHash: string; role: "ADMIN" | "MAHASISWA" };
const akunStore = new Map<string, Akun>();

export const hashPassword = (password: string): string => {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
};

export const verifikasiPassword = (password: string, tersimpan: string): boolean => {
  const [salt, hashAsli] = tersimpan.split(":");
  if (!salt || !hashAsli) return false;
  const hashUji = scryptSync(password, salt, 64);
  const bufAsli = Buffer.from(hashAsli, "hex");
  return bufAsli.length === hashUji.length && timingSafeEqual(bufAsli, hashUji);
};

export const register = (nama: string, email: string, password: string) => {
  const kunci = email.trim().toLowerCase();
  if (akunStore.has(kunci)) throw new Error("EMAIL_SUDAH_TERDAFTAR");
  const akun: Akun = {
    id: akunStore.size + 1,
    nama: nama.trim(),
    email: kunci,
    passwordHash: hashPassword(password),
    role: "MAHASISWA",
  };
  akunStore.set(kunci, akun);
  return { id: akun.id, nama: akun.nama, email: akun.email, role: akun.role };
};

export const login = (email: string, password: string) => {
  const akun = akunStore.get(email.trim().toLowerCase());
  if (!akun || !verifikasiPassword(password, akun.passwordHash)) {
    throw new Error("KREDENSIAL_TIDAK_VALID");
  }
  return { id: akun.id, nama: akun.nama, email: akun.email, role: akun.role };
};
