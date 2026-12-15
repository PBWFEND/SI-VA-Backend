import crypto from "node:crypto";
import { promisify } from "node:util";
import { prisma } from "../../client.ts";
import { ConflictError } from "./buku.service.ts";
import { generateToken } from "../middleware/auth.middleware.ts";

const scryptAsync = promisify(crypto.scrypt);

export class UnauthorizedError extends Error {
  readonly statusCode = 401;
  constructor(message = "Email atau password salah") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.randomBytes(16).toString("hex");
  const derivedKey = (await scryptAsync(password, salt, 64)) as Buffer;
  return `scrypt$${salt}$${derivedKey.toString("hex")}`;
}

export async function verifyPassword(
  password: string,
  storedHash: string
): Promise<boolean> {
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, originalKeyHex] = parts;
  const originalBuffer = Buffer.from(originalKeyHex, "hex");
  const derivedBuffer = (await scryptAsync(
    password,
    salt,
    originalBuffer.length
  )) as Buffer;
  if (originalBuffer.length !== derivedBuffer.length) return false;
  return crypto.timingSafeEqual(originalBuffer, derivedBuffer);
}

export const authService = {
  async register(data: { nama: string; nim: string; email: string; password: string }) {
    const email = data.email.trim().toLowerCase();
    const nim = data.nim.trim();

    const existing = await prisma.pengguna.findFirst({
      where: { OR: [{ email }, { nim }] },
    });
    if (existing) {
      throw new ConflictError("Email atau NIM sudah terdaftar");
    }

    const passwordHash = await hashPassword(data.password);
    const user = await prisma.pengguna.create({
      data: {
        nama: data.nama.trim(),
        nim,
        email,
        passwordHash,
        role: "mahasiswa",
      },
    });

    return {
      id: user.id,
      nama: user.nama,
      nim: user.nim,
      email: user.email,
      role: user.role,
    };
  },

  async login(data: { email: string; password: string }) {
    const email = data.email.trim().toLowerCase();
    const user = await prisma.pengguna.findUnique({ where: { email } });
    if (!user || !user.passwordHash) {
      throw new UnauthorizedError("Email atau password salah");
    }

    const valid = await verifyPassword(data.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedError("Email atau password salah");
    }

    const token = generateToken({
      sub: user.id,
      nama: user.nama,
      nim: user.nim,
      email: user.email,
      role: user.role,
    });

    return {
      token,
      user: {
        id: user.id,
        nama: user.nama,
        nim: user.nim,
        email: user.email,
        role: user.role,
      },
    };
  },
};
