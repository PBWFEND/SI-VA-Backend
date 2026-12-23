import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { Prisma } from "../../generated/prisma/client.ts";
import { getPrisma } from "../db.ts";
import { conflictError, notFoundError, unauthorizedError } from "../errors/app-error.ts";
import type { LoginInput, RegisterInput, RolePengguna } from "../validation/auth.validation.ts";
import { terbitkanAccessToken } from "./token.service.ts";

const scrypt = promisify(scryptCallback);
const KEY_LENGTH = 64;
const SALT_LENGTH = 16;

export interface PenggunaPublik {
  id: number;
  nama: string;
  email: string;
  nim: string | null;
  role: RolePengguna;
  createdAt: Date;
  updatedAt: Date;
}

const PUBLIC_USER_SELECT = {
  id: true,
  nama: true,
  email: true,
  nim: true,
  role: true,
  createdAt: true,
  updatedAt: true,
} as const;

export const hashPassword = async (password: string): Promise<string> => {
  const salt = randomBytes(SALT_LENGTH);
  const derivedKey = (await scrypt(password, salt, KEY_LENGTH)) as Buffer;
  return `scrypt$${salt.toString("hex")}$${derivedKey.toString("hex")}`;
};

export const verifyPassword = async (password: string, storedHash: string): Promise<boolean> => {
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") {
    return false;
  }

  const saltHex = parts[1];
  const keyHex = parts[2];
  if (!/^[0-9a-f]+$/i.test(saltHex) || !/^[0-9a-f]+$/i.test(keyHex)) {
    return false;
  }

  const salt = Buffer.from(saltHex, "hex");
  const expectedKey = Buffer.from(keyHex, "hex");
  if (salt.length === 0 || expectedKey.length === 0) {
    return false;
  }

  const derivedKey = (await scrypt(password, salt, expectedKey.length)) as Buffer;
  if (derivedKey.length !== expectedKey.length) {
    return false;
  }

  return timingSafeEqual(derivedKey, expectedKey);
};

// TODO(security): For internet-facing production apps, consider adding MFA, OAuth/OIDC,
// leaked-password detection, and refresh-token rotation with server-side revocation.
export const register = async (input: RegisterInput): Promise<PenggunaPublik> => {
  const passwordHash = await hashPassword(input.password);
  try {
    const user = await getPrisma().pengguna.create({
      data: {
        nama: input.nama,
        email: input.email,
        nim: input.nim ?? null,
        passwordHash,
        // Public registration always assigns lowest-privilege role.
        role: "anggota",
      },
      select: PUBLIC_USER_SELECT,
    });
    return user as PenggunaPublik;
  } catch (error: unknown) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw conflictError("Email atau NIM sudah terdaftar");
    }
    throw error;
  }
};

export const login = async (
  input: LoginInput,
): Promise<{ token: string; user: PenggunaPublik }> => {
  const user = await getPrisma().pengguna.findUnique({
    where: { email: input.email },
  });

  if (user === null) {
    throw unauthorizedError("Email atau password salah");
  }

  const valid = await verifyPassword(input.password, user.passwordHash);
  if (!valid) {
    throw unauthorizedError("Email atau password salah");
  }

  const role = user.role as RolePengguna;
  const token = terbitkanAccessToken(user.id, role);

  return {
    token,
    user: {
      id: user.id,
      nama: user.nama,
      email: user.email,
      nim: user.nim,
      role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },
  };
};

export const getProfileById = async (userId: number): Promise<PenggunaPublik> => {
  const user = await getPrisma().pengguna.findUnique({
    where: { id: userId },
    select: PUBLIC_USER_SELECT,
  });

  if (user === null) {
    throw notFoundError("Akun pengguna tidak ditemukan");
  }

  return user as PenggunaPublik;
};
