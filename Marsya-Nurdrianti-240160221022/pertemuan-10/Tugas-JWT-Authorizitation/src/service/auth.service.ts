import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { prisma } from "../client.ts";
import { isValidRole, type UserRole } from "./token.service.ts";

const scrypt = promisify(scryptCallback);
const KEY_LENGTH = 64;

export interface RegisterInput {
  nama: string;
  nim: string;
  email: string;
  password: string;
}

export interface PublicUserProfile {
  id: number;
  nama: string;
  nim: string;
  email: string;
  role: UserRole;
  createdAt: Date;
}

export class DuplicateAccountError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DuplicateAccountError";
  }
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const derivedKey = (await scrypt(password, salt, KEY_LENGTH)) as Buffer;
  return `scrypt$${salt.toString("hex")}$${derivedKey.toString("hex")}`;
}

export async function verifyPassword(
  password: string,
  storedHash: string
): Promise<boolean> {
  try {
    const parts = storedHash.split("$");
    if (parts.length !== 3 || parts[0] !== "scrypt") {
      return false;
    }

    const salt = Buffer.from(parts[1]!, "hex");
    const expectedKey = Buffer.from(parts[2]!, "hex");
    if (salt.length !== 16 || expectedKey.length !== KEY_LENGTH) {
      return false;
    }

    const actualKey = (await scrypt(password, salt, expectedKey.length)) as Buffer;
    return (
      actualKey.length === expectedKey.length &&
      timingSafeEqual(expectedKey, actualKey)
    );
  } catch {
    return false;
  }
}

const PUBLIC_USER_SELECT = {
  id: true,
  nama: true,
  nim: true,
  email: true,
  role: true,
  createdAt: true,
} as const;

function normalizeRole(role: string): UserRole {
  return isValidRole(role) ? role : "mahasiswa";
}

export async function registerUser(
  input: RegisterInput
): Promise<PublicUserProfile> {
  const email = input.email.trim().toLowerCase();
  const nim = input.nim.trim();

  const [emailExists, nimExists] = await Promise.all([
    prisma.user.findUnique({ where: { email }, select: { id: true } }),
    prisma.user.findUnique({ where: { nim }, select: { id: true } }),
  ]);

  if (emailExists) {
    throw new DuplicateAccountError("Email sudah terdaftar");
  }
  if (nimExists) {
    throw new DuplicateAccountError("NIM sudah terdaftar");
  }

  const passwordHash = await hashPassword(input.password);
  const user = await prisma.user.create({
    data: {
      nama: input.nama.trim(),
      nim,
      email,
      passwordHash,
      role: "mahasiswa",
    },
    select: PUBLIC_USER_SELECT,
  });

  return {
    ...user,
    role: normalizeRole(user.role),
  };
}

export async function loginUser(
  emailInput: string,
  password: string
): Promise<PublicUserProfile | null> {
  const email = emailInput.trim().toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } });

  // Pesan sama untuk email tidak ditemukan maupun password salah.
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return null;
  }

  // Jangan pernah mengembalikan passwordHash ke controller/response.
  return {
    id: user.id,
    nama: user.nama,
    nim: user.nim,
    email: user.email,
    role: normalizeRole(user.role),
    createdAt: user.createdAt,
  };
}

export async function getPublicUserById(
  userId: number
): Promise<PublicUserProfile | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: PUBLIC_USER_SELECT,
  });

  if (!user) {
    return null;
  }

  return {
    ...user,
    role: normalizeRole(user.role),
  };
}

export async function listPublicUsers(): Promise<PublicUserProfile[]> {
  const users = await prisma.user.findMany({
    orderBy: { id: "asc" },
    select: PUBLIC_USER_SELECT,
  });

  return users.map((user) => ({
    ...user,
    role: normalizeRole(user.role),
  }));
}
