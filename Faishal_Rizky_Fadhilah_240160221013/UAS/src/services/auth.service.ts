import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { prisma } from "../config/client.ts";
import { conflictError } from "../errors/app-error.ts";
import type { UserRole } from "./token.service.ts";

export interface RegisterDTO {
  nama: string;
  email: string;
  nim: string;
  password: string;
  role?: UserRole;
}

export interface PublicUser {
  id: number;
  nama: string;
  email: string;
  nim: string;
  role: UserRole;
  createdAt: Date;
}

const HASH_ALGO = "scrypt";
const SALT_BYTES = 16;
const KEY_BYTES = 64;
const HEX_PATTERN = /^[0-9a-f]+$/i;

const deriveKey = (password: string, salt: Buffer): Promise<Buffer> =>
  new Promise((resolve, reject) => {
    scryptCallback(password, salt, KEY_BYTES, (err, key) => {
      if (err) reject(err);
      else resolve(Buffer.from(key));
    });
  });

export const hashPassword = async (password: string): Promise<string> => {
  const salt = randomBytes(SALT_BYTES);
  const key = await deriveKey(password, salt);
  return `${HASH_ALGO}$${salt.toString("hex")}$${key.toString("hex")}`;
};

export const verifyPassword = async (password: string, storedHash: string): Promise<boolean> => {
  const parts = storedHash.split("$");
  if (parts.length !== 3) return false;
  const [algo, saltHex, keyHex] = parts;
  if (
    algo !== HASH_ALGO ||
    !saltHex ||
    !keyHex ||
    saltHex.length !== SALT_BYTES * 2 ||
    keyHex.length !== KEY_BYTES * 2 ||
    !HEX_PATTERN.test(saltHex) ||
    !HEX_PATTERN.test(keyHex)
  ) {
    return false;
  }
  const salt = Buffer.from(saltHex, "hex");
  const expected = Buffer.from(keyHex, "hex");
  const actual = await deriveKey(password, salt);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
};

export const register = async (input: RegisterDTO): Promise<PublicUser> => {
  const passwordHash = await hashPassword(input.password);
  try {
    const created = await prisma.pengguna.create({
      data: {
        nama: input.nama.trim(),
        email: input.email.trim().toLowerCase(),
        nim: input.nim.trim(),
        role: input.role ?? "user",
        passwordHash,
      },
      select: { id: true, nama: true, email: true, nim: true, role: true, createdAt: true },
    });
    return { ...created, role: created.role as UserRole };
  } catch (err: unknown) {
    if (typeof err === "object" && err !== null && "code" in err && (err as { code?: string }).code === "P2002") {
      throw conflictError("Email atau NIM sudah terdaftar");
    }
    throw err;
  }
};

export const authenticate = async (email: string, password: string): Promise<PublicUser | null> => {
  const normalized = email.trim().toLowerCase();
  const user = await prisma.pengguna.findUnique({
    where: { email: normalized },
    select: { id: true, nama: true, email: true, nim: true, role: true, passwordHash: true, createdAt: true },
  });
  if (!user) return null;

  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) return null;

  return {
    id: user.id,
    nama: user.nama,
    email: user.email,
    nim: user.nim,
    role: user.role as UserRole,
    createdAt: user.createdAt,
  };
};
