import type { RequestHandler } from "express";
import { notFoundError, unauthorizedError } from "../errors/app-error.ts";
import type { RequestTerautentikasi } from "../middleware/auth.middleware.ts";
import { prisma } from "../../client.ts";

export const handlerProfilSaya: RequestHandler = async (request, response) => {
  const klaim = (request as RequestTerautentikasi).klaim;
  if (!klaim) {
    throw unauthorizedError("Token tidak ditemukan");
  }

  const pengguna = await prisma.pengguna.findUnique({
    where: { id: klaim.sub },
    select: { id: true, nama: true, email: true, role: true, createdAt: true },
  });
  if (!pengguna) {
    throw notFoundError("Pengguna tidak ditemukan");
  }

  response.status(200).json({ success: true, message: "Profil berhasil diambil", data: pengguna });
};

export const handlerDaftarPengguna: RequestHandler = async (_request, response) => {
  const pengguna = await prisma.pengguna.findMany({
    select: { id: true, nama: true, email: true, role: true },
    orderBy: { id: "asc" },
  });
  response.status(200).json({ success: true, message: "Daftar pengguna berhasil diambil", data: pengguna });
};
