
/**
 * Pertemuan 10 — Service Authentication.
 * Tujuan: mengelola register, login, hash password, dan role pengguna.
 * Role pengguna digunakan untuk kebutuhan authorization JWT.
 */

import {
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from "node:crypto";

import { prisma } from "../../client.ts";

/** Data yang diperlukan untuk membuat akun baru. */
type DataRegister = {
  nama: string;
  email: string;
  password: string;
};

/** Profil pengguna yang aman untuk dikirim ke controller. */
export type ProfilPublik = {
  id: number;
  nama: string;
  email: string;
  role: string;
  createdAt: Date;
};

/** Menghitung derived key menggunakan scrypt secara asynchronous. */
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

/** Membuat hash password dengan salt acak. */
const hashPassword = async (password: string) => {
  const salt = randomBytes(16);
  const derivedKey = await hitungDerivedKey(password, salt);

  return `scrypt$${salt.toString("hex")}$${derivedKey.toString("hex")}`;
};

/** Memverifikasi password dengan hash yang tersimpan. */
const verifikasiPassword = async (
  password: string,
  storedHash: string
) => {
  const [algorithm, saltHex, keyHex] = storedHash.split("$");

  if (algorithm !== "scrypt" || !saltHex || !keyHex) {
    return false;
  }

  const salt = Buffer.from(saltHex, "hex");
  const expectedKey = Buffer.from(keyHex, "hex");
  const actualKey = await hitungDerivedKey(password, salt);

  return (
    actualKey.length === expectedKey.length &&
    timingSafeEqual(actualKey, expectedKey)
  );
};

/** Membuat akun baru dengan role default customer dari database. */
export const buatAkun = async ({
  nama,
  email,
  password,
}: DataRegister): Promise<ProfilPublik> => {
  const passwordHash = await hashPassword(password);

  return prisma.pengguna.create({
    data: {
      nama,
      email,
      passwordHash,
    },
    select: {
      id: true,
      nama: true,
      email: true,
      role: true,
      createdAt: true,
    },
  });
};

/** Memeriksa email dan password saat pengguna melakukan login. */
export const autentikasi = async (
  email: string,
  password: string
): Promise<ProfilPublik | null> => {
  const pengguna = await prisma.pengguna.findUnique({
    where: { email },
  });

  if (
    !pengguna ||
    !(await verifikasiPassword(password, pengguna.passwordHash))
  ) {
    return null;
  }

  return {
    id: pengguna.id,
    nama: pengguna.nama,
    email: pengguna.email,
    role: pengguna.role,
    createdAt: pengguna.createdAt,
  };
};
