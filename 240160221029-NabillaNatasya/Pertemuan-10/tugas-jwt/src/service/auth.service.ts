/**
 * Pertemuan 10 — Service authentication (lanjutan dari Pertemuan 9 dengan kolom role).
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
  role: string;
  createdAt: Date;
};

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

export const hashPassword = async (password: string): Promise<string> => {
  const salt = randomBytes(16);
  const derivedKey = await hitungDerivedKey(password, salt);
  return `scrypt$${salt.toString("hex")}$${derivedKey.toString("hex")}`;
};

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

/** Membuat akun dengan role default "mahasiswa" dari schema (tidak menerima role dari client). */
export const buatAkun = async ({ nama, nim, email, password }: DataRegister): Promise<ProfilPublik> => {
  const passwordHash = await hashPassword(password);
  return prisma.pengguna.create({
    data: {
      nama,
      nim: nim ?? null,
      email,
      passwordHash,
      role: "mahasiswa",
    },
    select: {
      id: true,
      nama: true,
      nim: true,
      email: true,
      role: true,
      createdAt: true,
    },
  });
};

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
    role: pengguna.role,
    createdAt: pengguna.createdAt,
  };
};

