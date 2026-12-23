import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { Prisma } from "../../generated/prisma/client.ts";
import { getPrisma } from "../../client.ts";

const scrypt = promisify(scryptCallback);

export class AuthError extends Error {
  readonly statusCode: number;
  constructor(message: string, statusCode: number) {
    super(message);
    this.name = "AuthError";
    this.statusCode = statusCode;
  }
}

export interface PenggunaPublik {
  id: number;
  nama: string;
  email: string;
  nim: string | null;
  role: string;
  createdAt: Date;
}

const PUBLIC_SELECT = {
  id: true,
  nama: true,
  email: true,
  nim: true,
  role: true,
  createdAt: true,
} as const;

export const hashPassword = async (password: string): Promise<string> => {
  const salt = randomBytes(16);
  const derivedKey = (await scrypt(password, salt, 64)) as Buffer;
  return `scrypt$${salt.toString("hex")}$${derivedKey.toString("hex")}`;
};

export const verifyPassword = async (password: string, storedHash: string): Promise<boolean> => {
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, saltHex, keyHex] = parts;
  if (!/^[0-9a-f]+$/i.test(saltHex) || !/^[0-9a-f]+$/i.test(keyHex)) return false;
  const salt = Buffer.from(saltHex, "hex");
  const expectedKey = Buffer.from(keyHex, "hex");
  if (salt.length === 0 || expectedKey.length === 0) return false;
  const derivedKey = (await scrypt(password, salt, expectedKey.length)) as Buffer;
  if (derivedKey.length !== expectedKey.length) return false;
  return timingSafeEqual(derivedKey, expectedKey);
};

export const register = async (input: {
  nama: string;
  email: string;
  nim?: string;
  password: string;
}): Promise<PenggunaPublik> => {
  const passwordHash = await hashPassword(input.password);
  try {
    return await getPrisma().pengguna.create({
      data: {
        nama: input.nama,
        email: input.email,
        nim: input.nim ?? null,
        passwordHash,
        role: "anggota",
      },
      select: PUBLIC_SELECT,
    });
  } catch (error: unknown) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new AuthError("Email atau NIM sudah terdaftar", 409);
    }
    throw error;
  }
};

export const login = async (input: {
  email: string;
  password: string;
}): Promise<PenggunaPublik> => {
  const user = await getPrisma().pengguna.findUnique({ where: { email: input.email } });
  if (user === null) {
    throw new AuthError("Email atau password salah", 401);
  }
  const cocok = await verifyPassword(input.password, user.passwordHash);
  if (!cocok) {
    throw new AuthError("Email atau password salah", 401);
  }
  return {
    id: user.id,
    nama: user.nama,
    email: user.email,
    nim: user.nim,
    role: user.role,
    createdAt: user.createdAt,
  };
};
