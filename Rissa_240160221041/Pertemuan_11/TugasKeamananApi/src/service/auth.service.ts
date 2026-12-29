import crypto from "node:crypto";
import { prisma } from "../../client.ts";
import { buatAccessToken } from "./token.service.ts";

const hashPassword = (password: string): string => {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
};

const verifikasiPassword = (password: string, tersimpan: string): boolean => {
  const [salt, hashAsli] = tersimpan.split(":");
  if (!salt || !hashAsli) return false;
  const hashCek = crypto.scryptSync(password, salt, 64).toString("hex");
  return crypto.timingSafeEqual(Buffer.from(hashAsli, "hex"), Buffer.from(hashCek, "hex"));
};

export const registerPengguna = async (input: {
  nama: string;
  email: string;
  password: string;
  role?: string;
}) => {
  const pengguna = await prisma.pengguna.create({
    data: {
      nama: input.nama,
      email: input.email,
      passwordHash: hashPassword(input.password),
      role: input.role ?? "anggota",
    },
    select: {
      id: true,
      nama: true,
      email: true,
      role: true,
      createdAt: true,
    },
  });

  return pengguna;
};

export const loginPengguna = async (email: string, password: string) => {
  const pengguna = await prisma.pengguna.findUnique({
    where: { email },
  });

  if (!pengguna || !verifikasiPassword(password, pengguna.passwordHash)) {
    return null;
  }

  const token = buatAccessToken({ sub: pengguna.id, role: pengguna.role });

  return {
    token,
    pengguna: {
      id: pengguna.id,
      nama: pengguna.nama,
      email: pengguna.email,
      role: pengguna.role,
    },
  };
};