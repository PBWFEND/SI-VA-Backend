import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { prisma } from "../config/prisma.ts";
import { conflictError, notFoundError } from "../errors/app-error.ts";
import type { RegisterDTO } from "../validations/auth.validation.ts";
import type { UserRole } from "./token.service.ts";

const scrypt = promisify(scryptCallback);
const SALT_BYTES = 16;
const KEY_LENGTH = 64;

const PUBLIC_USER_SELECT = {
  id: true,
  nama: true,
  email: true,
  nim: true,
  role: true,
  createdAt: true,
  updatedAt: true,
} as const;

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_BYTES);
  const derivedKey = (await scrypt(password, salt, KEY_LENGTH)) as Buffer;
  return `scrypt$${salt.toString("hex")}$${derivedKey.toString("hex")}`;
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  try {
    const parts = storedHash.split("$");
    if (parts.length !== 3 || parts[0] !== "scrypt") return false;

    const salt = Buffer.from(parts[1]!, "hex");
    const expectedKey = Buffer.from(parts[2]!, "hex");
    if (salt.length !== SALT_BYTES || expectedKey.length !== KEY_LENGTH) return false;

    const actualKey = (await scrypt(password, salt, expectedKey.length)) as Buffer;
    return actualKey.length === expectedKey.length && timingSafeEqual(expectedKey, actualKey);
  } catch {
    return false;
  }
}

export async function registerMahasiswa(input: RegisterDTO) {
  const [emailExists, nimExists] = await Promise.all([
    prisma.user.findUnique({ where: { email: input.email }, select: { id: true } }),
    prisma.user.findUnique({ where: { nim: input.nim }, select: { id: true } }),
  ]);

  if (emailExists) throw conflictError("Email sudah terdaftar");
  if (nimExists) throw conflictError("NIM sudah terdaftar");

  const passwordHash = await hashPassword(input.password);
  return prisma.user.create({
    data: {
      nama: input.nama,
      email: input.email,
      nim: input.nim,
      passwordHash,
      role: "MAHASISWA",
    },
    select: PUBLIC_USER_SELECT,
  });
}

export async function authenticateUser(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return null;
  }

  return {
    id: user.id,
    nama: user.nama,
    email: user.email,
    nim: user.nim,
    role: user.role as UserRole,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export async function getUserById(userId: number) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: PUBLIC_USER_SELECT,
  });
  if (!user) throw notFoundError("Pengguna tidak ditemukan");
  return user;
}

export async function listUsers(roleFilter?: UserRole) {
  return prisma.user.findMany({
    where: roleFilter ? { role: roleFilter } : undefined,
    select: PUBLIC_USER_SELECT,
    orderBy: { id: "asc" },
  });
}

export async function updateUserRole(userId: number, role: UserRole) {
  const exists = await prisma.user.findUnique({ where: { id: userId }, select: { id: true } });
  if (!exists) throw notFoundError("Pengguna tidak ditemukan");
  return prisma.user.update({
    where: { id: userId },
    data: { role },
    select: PUBLIC_USER_SELECT,
  });
}
