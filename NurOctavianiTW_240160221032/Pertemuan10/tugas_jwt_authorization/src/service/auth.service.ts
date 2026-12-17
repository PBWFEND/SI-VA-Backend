import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { prisma } from "../../client.ts";
import { ConflictError, NotFoundError } from "./buku.service.ts";
import { buatAccessToken, type RolePengguna } from "./token.service.ts";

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

export interface LoginResult {
  token: string;
  pengguna: ProfilPublik;
}

export const hashPassword = async (password: string): Promise<string> => {
  const salt = randomBytes(SALT_BYTES);
  const derivedKey = (await scryptAsync(password, salt, KEY_LENGTH)) as Buffer;
  return `scrypt$${salt.toString("hex")}$${derivedKey.toString("hex")}`;
};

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

const selectProfilPublik = {
  id: true,
  nim: true,
  nama: true,
  email: true,
  role: true,
  createdAt: true,
} as const;

export const register = async (input: RegisterInput): Promise<ProfilPublik> => {
  const email = input.email.trim().toLowerCase();
  const nim = input.nim.trim();
  const nama = input.nama.trim();
  const passwordHash = await hashPassword(input.password);

  try {
    return await prisma.pengguna.create({
      data: {
        nim,
        nama,
        email,
        passwordHash,
        role: "anggota",
      },
      select: selectProfilPublik,
    });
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

export const login = async (
  emailInput: string,
  password: string
): Promise<LoginResult | null> => {
  const email = emailInput.trim().toLowerCase();
  const pengguna = await prisma.pengguna.findUnique({
    where: { email },
    select: {
      ...selectProfilPublik,
      passwordHash: true,
    },
  });

  if (!pengguna) {
    return null;
  }

  const cocok = await verifyPassword(password, pengguna.passwordHash);
  if (!cocok) {
    return null;
  }

  const token = buatAccessToken(pengguna.id, pengguna.role as RolePengguna);
  const { passwordHash: _ignored, ...profil } = pengguna;

  // TODO(security): Implementasikan refresh token revocation list jika logout instan diperlukan.
  return {
    token,
    pengguna: profil,
  };
};

export const findProfilById = async (id: number): Promise<ProfilPublik> => {
  const pengguna = await prisma.pengguna.findUnique({
    where: { id },
    select: selectProfilPublik,
  });
  if (!pengguna) {
    throw new NotFoundError(`Pengguna dengan ID '${id}' tidak ditemukan`);
  }
  return pengguna;
};

export const findAllPengguna = async (): Promise<ProfilPublik[]> => {
  return await prisma.pengguna.findMany({
    orderBy: { id: "asc" },
    select: selectProfilPublik,
  });
};

export const authService = {
  hashPassword,
  verifyPassword,
  register,
  login,
  findProfilById,
  findAllPengguna,
};

export default authService;
