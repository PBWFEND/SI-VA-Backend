/**
 * Pertemuan 9 — Service authentication.
 * Tujuan: memisahkan pembuatan/verifikasi password hash dan akses database Pengguna dari lapisan HTTP.
 * Menggunakan modul bawaan node:crypto (randomBytes, scrypt, timingSafeEqual) dan Prisma Client singleton P8.
 */

import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { prisma } from "../config/client.ts";
import { ConflictError } from "./mahasiswa.service.ts";

/**
 * Data masukan untuk registrasi akun pengguna baru.
 */
export interface DataRegister {
  nama: string;
  email: string;
  nim: string;
  password: string;
}

/**
 * Representasi profil pengguna yang aman untuk dikembalikan ke pemanggil (tanpa passwordHash).
 */
export interface ProfilPublik {
  id: number;
  nama: string;
  email: string;
  nim: string;
  createdAt: Date;
}

const HASH_ALGORITHM = "scrypt";
const SALT_BYTES = 16;
const DERIVED_KEY_BYTES = 64;
const HEX_PATTERN = /^[0-9a-f]+$/i;

/**
 * Menghitung derived key secara asynchronous menggunakan scrypt agar tidak memblokir event loop.
 */
const hitungDerivedKey = (password: string, salt: Buffer): Promise<Buffer> =>
  new Promise<Buffer>((resolve, reject) => {
    scryptCallback(password, salt, DERIVED_KEY_BYTES, (error, key) => {
      if (error) {
        reject(error);
        return;
      }

      resolve(Buffer.from(key));
    });
  });

/**
 * Membuat password hash dengan salt acak menggunakan scrypt.
 * Format penyimpanan: scrypt$<salt-hex>$<derived-key-hex>
 */
export const hashPassword = async (password: string): Promise<string> => {
  const salt = randomBytes(SALT_BYTES);
  const derivedKey = await hitungDerivedKey(password, salt);
  return `${HASH_ALGORITHM}$${salt.toString("hex")}$${derivedKey.toString("hex")}`;
};

/**
 * Memverifikasi password kandidat terhadap hash tersimpan menggunakan timingSafeEqual.
 * Mengembalikan false secara aman jika format hash rusak atau tidak valid.
 */
export const verifikasiPassword = async (
  password: string,
  storedHash: string
): Promise<boolean> => {
  if (typeof password !== "string" || typeof storedHash !== "string") {
    return false;
  }

  const parts = storedHash.split("$");
  if (parts.length !== 3) {
    return false;
  }

  const [algorithm, saltHex, keyHex] = parts;
  if (
    algorithm !== HASH_ALGORITHM ||
    !saltHex ||
    !keyHex ||
    saltHex.length !== SALT_BYTES * 2 ||
    keyHex.length !== DERIVED_KEY_BYTES * 2 ||
    !HEX_PATTERN.test(saltHex) ||
    !HEX_PATTERN.test(keyHex)
  ) {
    return false;
  }

  try {
    const salt = Buffer.from(saltHex, "hex");
    const expectedKey = Buffer.from(keyHex, "hex");
    const actualKey = await hitungDerivedKey(password, salt);

    if (actualKey.length !== expectedKey.length) {
      return false;
    }

    return timingSafeEqual(actualKey, expectedKey);
  } catch {
    return false;
  }
};

/**
 * Mendeteksi error pelanggaran unique constraint Prisma (P2002) tanpa mengekspos detail SQL.
 */
const isUniqueConstraintError = (error: unknown): boolean =>
  typeof error === "object" &&
  error !== null &&
  "code" in error &&
  (error as { code?: unknown }).code === "P2002";

/**
 * Mendaftarkan akun pengguna baru ke database dengan password yang sudah di-hash.
 * Melempar ConflictError (409) jika email atau NIM sudah terdaftar.
 * Hanya mengembalikan profil publik tanpa passwordHash.
 */
export const buatAkun = async ({
  nama,
  email,
  nim,
  password,
}: DataRegister): Promise<ProfilPublik> => {
  const passwordHash = await hashPassword(password);

  try {
    return await prisma.pengguna.create({
      data: {
        nama: nama.trim(),
        email: email.trim().toLowerCase(),
        nim: nim.trim(),
        passwordHash,
      },
      select: {
        id: true,
        nama: true,
        email: true,
        nim: true,
        createdAt: true,
      },
    });
  } catch (error: unknown) {
    if (isUniqueConstraintError(error)) {
      throw new ConflictError("Email atau NIM sudah terdaftar");
    }
    throw error;
  }
};

/**
 * Memverifikasi kredensial login berdasarkan email dan password.
 * Mengembalikan ProfilPublik jika valid, atau null jika email tidak ditemukan / password salah
 * agar tidak membocorkan keberadaan akun.
 */
export const autentikasi = async (
  email: string,
  password: string
): Promise<ProfilPublik | null> => {
  const emailNormal = email.trim().toLowerCase();
  const pengguna = await prisma.pengguna.findUnique({
    where: { email: emailNormal },
    select: {
      id: true,
      nama: true,
      email: true,
      nim: true,
      passwordHash: true,
      createdAt: true,
    },
  });

  if (!pengguna) {
    return null;
  }

  const cocok = await verifikasiPassword(password, pengguna.passwordHash);
  if (!cocok) {
    return null;
  }

  return {
    id: pengguna.id,
    nama: pengguna.nama,
    email: pengguna.email,
    nim: pengguna.nim,
    createdAt: pengguna.createdAt,
  };
};

export const authService = {
  hashPassword,
  verifikasiPassword,
  buatAkun,
  autentikasi,
};

export default authService;
