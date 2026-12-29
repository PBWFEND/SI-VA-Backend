import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { prisma } from "../client.ts";

const scrypt = promisify(scryptCallback);
const KEY_LENGTH = 64;

export interface RegisterInput {
  nama: string;
  nim: string;
  email: string;
  password: string;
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

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  try {
    const parts = storedHash.split("$");
    if (parts.length !== 3 || parts[0] !== "scrypt") return false;

    const salt = Buffer.from(parts[1]!, "hex");
    const expectedKey = Buffer.from(parts[2]!, "hex");
    if (salt.length !== 16 || expectedKey.length !== KEY_LENGTH) return false;

    const actualKey = (await scrypt(password, salt, expectedKey.length)) as Buffer;
    return actualKey.length === expectedKey.length && timingSafeEqual(expectedKey, actualKey);
  } catch {
    return false;
  }
}

export async function registerUser(input: RegisterInput) {
  const email = input.email.trim().toLowerCase();
  const nim = input.nim.trim();

  const [emailExists, nimExists] = await Promise.all([
    prisma.user.findUnique({ where: { email }, select: { id: true } }),
    prisma.user.findUnique({ where: { nim }, select: { id: true } }),
  ]);

  if (emailExists) throw new DuplicateAccountError("Email sudah terdaftar");
  if (nimExists) throw new DuplicateAccountError("NIM sudah terdaftar");

  const passwordHash = await hashPassword(input.password);
  const user = await prisma.user.create({
    data: { nama: input.nama.trim(), nim, email, passwordHash },
    select: { id: true, nama: true, nim: true, email: true, createdAt: true },
  });

  return user;
}

export async function loginUser(emailInput: string, password: string) {
  const email = emailInput.trim().toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } });

  // Pesan yang sama untuk email tidak terdaftar maupun password salah.
  if (!user || !(await verifyPassword(password, user.passwordHash))) return null;

  // Jangan pernah mengembalikan passwordHash ke controller/response.
  return {
    id: user.id,
    nama: user.nama,
    nim: user.nim,
    email: user.email,
    createdAt: user.createdAt,
  };
}
