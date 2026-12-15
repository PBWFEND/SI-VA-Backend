import crypto from "node:crypto";
import { promisify } from "node:util";
import { prisma } from "../../client.ts";
import { conflictError, unauthorizedError } from "../errors/app-error.ts";
import { generateToken } from "../middleware/auth.middleware.ts";

const scryptAsync = promisify(crypto.scrypt);

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.randomBytes(16).toString("hex");
  const dk = (await scryptAsync(password, salt, 64)) as Buffer;
  return `scrypt$${salt}$${dk.toString("hex")}`;
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, hex] = parts;
  const orig = Buffer.from(hex, "hex");
  const derived = (await scryptAsync(password, salt, orig.length)) as Buffer;
  return orig.length === derived.length && crypto.timingSafeEqual(orig, derived);
}

export const authService = {
  async register(data: { nama: string; nim: string; email: string; password: string }) {
    const email = data.email.trim().toLowerCase();
    const nim = data.nim.trim();
    const exists = await prisma.pengguna.findFirst({
      where: { OR: [{ email }, { nim }] },
    });
    if (exists) throw conflictError("Email atau NIM sudah terdaftar");

    const passwordHash = await hashPassword(data.password);
    const user = await prisma.pengguna.create({
      data: { nama: data.nama.trim(), nim, email, passwordHash, role: "mahasiswa" },
    });
    return { id: user.id, nama: user.nama, nim: user.nim, email: user.email, role: user.role };
  },

  async login(data: { email: string; password: string }) {
    const email = data.email.trim().toLowerCase();
    const user = await prisma.pengguna.findUnique({ where: { email } });
    if (!user || !(await verifyPassword(data.password, user.passwordHash))) {
      throw unauthorizedError("Email atau password salah");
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
      user: { id: user.id, nama: user.nama, nim: user.nim, email: user.email, role: user.role },
    };
  },
};
