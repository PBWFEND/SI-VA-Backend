import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { prisma } from "../../client.ts";
import { ConflictError } from "./buku.service.ts";

const scryptAsync = promisify(scryptCallback);
const SALT_BYTES = 16;
const KEY_LENGTH = 64;

export interface RegisterInput {
  nim: string;
  nama: string;
  email: string;
  password: string;
}

export interface ProfilPublik {
  id: number;
  nim: string;
  nama: string;
  email: string;
  role: string;
  createdAt: Date;
}

/**
 * Menghasilkan hash password format scrypt$<saltHex>$<derivedKeyHex>.
 */
export const hashPassword = async (password: string): Promise<string> => {
  const salt = randomBytes(SALT_BYTES);
  const derivedKey = (await scryptAsync(password, salt, KEY_LENGTH)) as Buffer;
  return `scrypt$${salt.toString("hex")}$${derivedKey.toString("hex")}`;
};

/**
 * Memverifikasi password mentah terhadap hash scrypt tersimpan secara constant-time.
 */
export const verifyPassword = async (
  password: string,
  storedHash: string
): Promise<boolean> => {
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") {
    return false;
  }

  const salt = Buffer.from(parts[1], "hex");
  const expectedKey = Buffer.from(parts[2], "hex");
  if (salt.length === 0 || expectedKey.length === 0) {
    return false;
  }

  const derivedKey = (await scryptAsync(password, salt, expectedKey.length)) as Buffer;
  if (derivedKey.length !== expectedKey.length) {
    return false;
  }

  return timingSafeEqual(derivedKey, expectedKey);
};

const toProfilPublik = (pengguna: {
  id: number;
  nim: string;
  nama: string;
  email: string;
  role: string;
  createdAt: Date;
}): ProfilPublik => ({
  id: pengguna.id,
  nim: pengguna.nim,
  nama: pengguna.nama,
  email: pengguna.email,
  role: pengguna.role,
  createdAt: pengguna.createdAt,
});

/**
 * Mendaftarkan pengguna baru dengan role default aman "anggota".
 */
export const register = async (input: RegisterInput): Promise<ProfilPublik> => {
  const email = input.email.trim().toLowerCase();
  const nim = input.nim.trim();
  const nama = input.nama.trim();
  const passwordHash = await hashPassword(input.password);

  try {
    const pengguna = await prisma.pengguna.create({
      data: {
        nim,
        nama,
        email,
        passwordHash,
        // Role selalu ditetapkan di server untuk mencegah privilege escalation.
        role: "anggota",
      },
      select: {
        id: true,
        nim: true,
        nama: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    return toProfilPublik(pengguna);
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code: string }).code === "P2002"
    ) {
      throw new ConflictError("Email atau NIM sudah terdaftar");
    }
    throw error;
  }
};

/**
 * Memverifikasi kredensial login dan mengembalikan profil publik jika valid.
 */
export const login = async (
  emailInput: string,
  password: string
): Promise<ProfilPublik | null> => {
  const email = emailInput.trim().toLowerCase();
  const pengguna = await prisma.pengguna.findUnique({
    where: { email },
    select: {
      id: true,
      nim: true,
      nama: true,
      email: true,
      passwordHash: true,
      role: true,
      createdAt: true,
    },
  });

  if (!pengguna) {
    return null;
  }

  const cocok = await verifyPassword(password, pengguna.passwordHash);
  if (!cocok) {
    return null;
  }

  // TODO(security): Implementasikan MFA, verifikasi email, dan rate limiting login pada tahap lanjutan.
  return toProfilPublik(pengguna);
};

export const authService = {
  hashPassword,
  verifyPassword,
  register,
  login,
};

export default authService;
