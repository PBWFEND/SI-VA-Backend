import { prisma } from "../config/client.ts";
import { AppError } from "../errors/AppError.ts";
import { hashPassword, verifyPassword } from "../utils/password.ts";
import { tokenService, type UserTokenPayload } from "./token.service.ts";

export interface RegisterDTO {
  nim: string;
  nama: string;
  email: string;
  password: string;
}

export interface LoginDTO {
  email: string;
  password: string;
}

export interface PublicUser {
  id: number;
  nim: string;
  nama: string;
  email: string;
  role: string;
  createdAt: Date;
}

/**
 * Registrasi publik pengguna baru.
 * Peran selalu ditetapkan menjadi "MAHASISWA" (mengabaikan field role dari client)
 * untuk mencegah privilege escalation ke ADMIN/DOSEN/STAF.
 */
export async function registerUser(dto: RegisterDTO): Promise<PublicUser> {
  const normalizedEmail = dto.email.trim().toLowerCase();
  const normalizedNim = dto.nim.trim();

  const existingEmail = await prisma.pengguna.findUnique({
    where: { email: normalizedEmail },
  });
  if (existingEmail) {
    throw AppError.conflict("Alamat email sudah terdaftar dalam sistem", {
      field: "email",
    });
  }

  const existingNim = await prisma.pengguna.findUnique({
    where: { nim: normalizedNim },
  });
  if (existingNim) {
    throw AppError.conflict("NIM sudah terdaftar dalam sistem", {
      field: "nim",
    });
  }

  const passwordHash = await hashPassword(dto.password);

  const newUser = await prisma.pengguna.create({
    data: {
      nim: normalizedNim,
      nama: dto.nama.trim(),
      email: normalizedEmail,
      passwordHash,
      role: "MAHASISWA",
    },
    select: {
      id: true,
      nim: true,
      nama: true,
      email: true,
      role: true,
      createdAt: true,
    },
  });

  return newUser;
}

export async function loginUser(dto: LoginDTO): Promise<{
  token: string;
  tokenType: "Bearer";
  expiresIn: string;
  user: Omit<PublicUser, "createdAt">;
}> {
  const normalizedEmail = dto.email.trim().toLowerCase();
  const user = await prisma.pengguna.findUnique({
    where: { email: normalizedEmail },
  });

  if (!user) {
    throw AppError.unauthorized("Email atau kata sandi tidak cocok");
  }

  const isPasswordValid = await verifyPassword(dto.password, user.passwordHash);
  if (!isPasswordValid) {
    throw AppError.unauthorized("Email atau kata sandi tidak cocok");
  }

  const tokenPayload: UserTokenPayload = {
    sub: user.id,
    nim: user.nim,
    nama: user.nama,
    email: user.email,
    role: user.role.toUpperCase(),
  };

  const { token, tokenType, expiresIn } =
    tokenService.generateAccessToken(tokenPayload);

  return {
    token,
    tokenType,
    expiresIn,
    user: {
      id: user.id,
      nim: user.nim,
      nama: user.nama,
      email: user.email,
      role: user.role.toUpperCase(),
    },
  };
}

export async function getUserProfile(userId: number): Promise<PublicUser> {
  const user = await prisma.pengguna.findUnique({
    where: { id: userId },
    select: {
      id: true,
      nim: true,
      nama: true,
      email: true,
      role: true,
      createdAt: true,
    },
  });

  if (!user) {
    throw AppError.notFound("Profil pengguna tidak ditemukan");
  }

  return user;
}

export const authService = {
  registerUser,
  loginUser,
  getUserProfile,
};
