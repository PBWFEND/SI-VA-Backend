import { scryptSync, randomBytes, timingSafeEqual } from "node:crypto";
import { prisma } from "../config/client.ts";
import { conflictError, unauthorizedError } from "../errors/app-error.ts";
import { tokenService, type UserTokenPayload } from "./token.service.ts";

export const hashPassword = (password: string): string => {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = scryptSync(password, salt, 64);
  return `${salt}:${derivedKey.toString("hex")}`;
};

export const verifyPassword = (password: string, storedHash: string): boolean => {
  const [salt, key] = storedHash.split(":");
  if (!salt || !key) return false;
  const derivedKey = scryptSync(password, salt, 64);
  const keyBuffer = Buffer.from(key, "hex");
  if (derivedKey.length !== keyBuffer.length) return false;
  return timingSafeEqual(derivedKey, keyBuffer);
};

export interface RegisterDTO {
  nim: string;
  nama: string;
  email: string;
  password: string;
  role?: string;
}

export interface LoginDTO {
  email: string;
  password: string;
}

export const register = async (dto: RegisterDTO) => {
  const normalizedEmail = dto.email.toLowerCase().trim();
  const normalizedNim = dto.nim.trim();

  const existingEmail = await prisma.pengguna.findUnique({ where: { email: normalizedEmail } });
  if (existingEmail) {
    throw conflictError("Email sudah terdaftar dalam sistem");
  }

  const existingNim = await prisma.pengguna.findUnique({ where: { nim: normalizedNim } });
  if (existingNim) {
    throw conflictError("NIM sudah terdaftar dalam sistem");
  }

  const passwordHash = hashPassword(dto.password);
  const assignedRole =
    dto.role && ["ADMIN", "DOSEN", "STAF", "MAHASISWA"].includes(dto.role.toUpperCase())
      ? dto.role.toUpperCase()
      : "MAHASISWA";

  return prisma.pengguna.create({
    data: {
      nim: normalizedNim,
      nama: dto.nama.trim(),
      email: normalizedEmail,
      passwordHash,
      role: assignedRole,
    },
    select: {
      id: true,
      nim: true,
      nama: true,
      email: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
  });
};

export const login = async (dto: LoginDTO) => {
  const user = await prisma.pengguna.findUnique({
    where: { email: dto.email.toLowerCase().trim() },
  });

  if (!user || !verifyPassword(dto.password, user.passwordHash)) {
    throw unauthorizedError("Email atau kata sandi salah");
  }

  const tokenPayload: UserTokenPayload = {
    sub: user.id,
    nim: user.nim,
    nama: user.nama,
    email: user.email,
    role: user.role,
  };

  return {
    user: {
      id: user.id,
      nim: user.nim,
      nama: user.nama,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },
    ...tokenService.generateAccessToken(tokenPayload),
  };
};

export const authService = {
  hashPassword,
  verifyPassword,
  register,
  login,
};

export default authService;
