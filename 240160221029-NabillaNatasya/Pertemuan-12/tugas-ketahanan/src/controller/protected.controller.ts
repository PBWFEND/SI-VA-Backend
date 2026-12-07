/**
 * Pertemuan 12 — Controller endpoint terlindungi terintegrasi AppError.
 */

import type { RequestHandler } from "express";
import { prisma } from "../config/client.ts";
import { notFoundError, unauthorizedError } from "../errors/app-error.ts";
import type { RequestTerautentikasi } from "../middleware/auth.middleware.ts";

export const handlerProfilSaya: RequestHandler = async (request, response) => {
  const klaim = (request as RequestTerautentikasi).klaim;
  if (!klaim) {
    throw unauthorizedError("Token tidak ditemukan");
  }

  const pengguna = await prisma.pengguna.findUnique({
    where: { id: klaim.sub },
    select: { id: true, nama: true, nim: true, email: true, role: true, createdAt: true },
  });

  if (!pengguna) {
    throw notFoundError("Pengguna tidak ditemukan");
  }

  return response.status(200).json({
    success: true,
    message: "Profil berhasil diambil",
    data: pengguna,
  });
};

export const handlerDaftarPengguna: RequestHandler = async (_request, response) => {
  const pengguna = await prisma.pengguna.findMany({
    select: { id: true, nama: true, nim: true, email: true, role: true, createdAt: true },
    orderBy: { id: "asc" },
  });

  return response.status(200).json({
    success: true,
    message: "Daftar pengguna berhasil diambil",
    total: pengguna.length,
    data: pengguna,
  });
};

export const handlerRingkasanStaf: RequestHandler = async (_request, response) => {
  const [totalAbsensi, hadir, izin, sakit, alpa] = await Promise.all([
    prisma.absensi.count(),
    prisma.absensi.count({ where: { status: "Hadir" } }),
    prisma.absensi.count({ where: { status: "Izin" } }),
    prisma.absensi.count({ where: { status: "Sakit" } }),
    prisma.absensi.count({ where: { status: "Alpa" } }),
  ]);

  return response.status(200).json({
    success: true,
    message: "Ringkasan rekap absensi staf berhasil diambil",
    data: { totalAbsensi, hadir, izin, sakit, alpa },
  });
};
