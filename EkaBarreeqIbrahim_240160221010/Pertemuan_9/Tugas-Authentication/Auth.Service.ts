/**
 * Pertemuan 9 — Service Layer: Authentication (scrypt + salt + timingSafeEqual)
 * Nama  : Eka Barreeq Ibrahim
 * NIM   : 240160221010
 * Kelas : SI-VA
 */

import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { prisma } from "../../client.ts";

export type DataRegister = {
  nim: string;
  nama: string;
  email: string;
  password: string;
};

export type ProfilPublik = {
  id: number;
  nim: string;
  nama: string;
  email: string;
  role: string;
  createdAt: Date;
};

/** Derivasi kunci asynchronous agar tidak memblokir event loop Node.js. */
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

/** Format tersimpan: scrypt$<salt-hex>$<derived-key-hex> */
const hashPassword = async (password: string): Promise<string> => {
  const salt = randomBytes(16);
  const derivedKey = await hitungDerivedKey(password, salt);
  return `scrypt$${salt.toString("hex")}$${derivedKey.toString("hex")}`;
};

const verifikasiPassword = async (password: string, storedHash: string): Promise<boolean> => {
  const [algorithm, saltHex, keyHex] = storedHash.split("$");
  if (algorithm !== "scrypt" || !saltHex || !keyHex) {
    return false;
  }

  const salt = Buffer.from(saltHex, "hex");
  const expectedKey = Buffer.from(keyHex, "hex");
  const actualKey = await hitungDerivedKey(password, salt);

  return actualKey.length === expectedKey.length && timingSafeEqual(actualKey, expectedKey);
};

export const buatAkun = async ({ nim, nama, email, password }: DataRegister): Promise<ProfilPublik> => {
  const passwordHash = await hashPassword(password);
  return prisma.pengguna.create({
    data: { nim, nama, email, passwordHash },
    select: { id: true, nim: true, nama: true, email: true, role: true, createdAt: true },
  });
};

export const autentikasi = async (email: string, password: string): Promise<ProfilPublik | null> => {
  const pengguna = await prisma.pengguna.findUnique({ where: { email } });
  if (!pengguna || !(await verifikasiPassword(password, pengguna.passwordHash))) {
    return null;
  }

  return {
    id: pengguna.id,
    nim: pengguna.nim,
    nama: pengguna.nama,
    email: pengguna.email,
    role: pengguna.role,
    createdAt: pengguna.createdAt,
  };
};