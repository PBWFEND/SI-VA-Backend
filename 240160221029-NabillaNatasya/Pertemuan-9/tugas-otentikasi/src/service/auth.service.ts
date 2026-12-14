/**
 * Pertemuan 9 — Service authentication.
 * Tujuan: memisahkan akses database serta pembuatan dan verifikasi hash dari HTTP.
 * Algoritma: node:crypto scrypt dengan salt acak 16 byte dan timingSafeEqual.
 */

import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { prisma } from "../../client.ts";

export type DataRegister = {
  nama: string;
  nim?: string | null;
  email: string;
  password: string;
};

export type ProfilPublik = {
  id: number;
  nama: string;
  nim: string | null;
  email: string;
  createdAt: Date;
};

/** Menghitung derived key asynchronous agar operasi CPU tidak memblokir event loop. */
const hitungDerivedKey = (password: string, salt: Buffer) =>
  new Promise<Buffer>((resolve, reject) => {
    scryptCallback(password, salt, 64, (error, key) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(Buffer.from(key));
    });
  });

/** Menyimpan salt bersama hash agar verifikasi dapat mengulang derivasi untuk akun tertentu. */
export const hashPassword = async (password: string): Promise<string> => {
  const salt = randomBytes(16);
  const derivedKey = await hitungDerivedKey(password, salt);
  return `scrypt$${salt.toString("hex")}$${derivedKey.toString("hex")}`;
};

/** Membandingkan kandidat login dengan hash tanpa mengungkap field kredensial. */
export const verifikasiPassword = async (password: string, storedHash: string): Promise<boolean> => {
  const parts = storedHash.split("$");
  if (parts.length !== 3) {
    return false;
  }

  const [algorithm, saltHex, keyHex] = parts;
  if (algorithm !== "scrypt" || !saltHex || !keyHex) {
    return false;
  }

  const salt = Buffer.from(saltHex, "hex");
  const expectedKey = Buffer.from(keyHex, "hex");
  if (salt.length === 0 || expectedKey.length === 0) {
    return false;
  }

  const actualKey = await hitungDerivedKey(password, salt);
  return actualKey.length === expectedKey.length && timingSafeEqual(actualKey, expectedKey);
};

/** Membuat akun pengguna baru dan mengembalikan hanya profil publik tanpa passwordHash. */
export const buatAkun = async ({ nama, nim, email, password }: DataRegister): Promise<ProfilPublik> => {
  const passwordHash = await hashPassword(password);
  return prisma.pengguna.create({
    data: {
      nama,
      nim: nim ?? null,
      email,
      passwordHash,
    },
    select: {
      id: true,
      nama: true,
      nim: true,
      email: true,
      createdAt: true,
    },
  });
};

/** Mengembalikan profil publik hanya jika email ditemukan dan password cocok. */
export const autentikasi = async (email: string, password: string): Promise<ProfilPublik | null> => {
  const pengguna = await prisma.pengguna.findUnique({ where: { email } });
  if (!pengguna || !(await verifikasiPassword(password, pengguna.passwordHash))) {
    return null;
  }

  return {
    id: pengguna.id,
    nama: pengguna.nama,
    nim: pengguna.nim,
    email: pengguna.email,
    createdAt: pengguna.createdAt,
  };
};

