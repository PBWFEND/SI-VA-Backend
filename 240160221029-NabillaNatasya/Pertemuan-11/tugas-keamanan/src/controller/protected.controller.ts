/**
 * Pertemuan 10 — Controller endpoint terlindungi (profil saya, daftar pengguna, ringkasan staf/pengurus).
 */

import type { RequestHandler } from "express";
import type { RequestTerautentikasi } from "../middleware/auth.middleware.ts";
import { prisma } from "../../client.ts";

/** GET /protected/me — Mengambil profil pengguna yang sedang login (semua role). */
export const handlerProfilSaya: RequestHandler = async (request, response, next) => {
  try {
    const klaim = (request as RequestTerautentikasi).klaim;
    if (!klaim) {
      return response.status(401).json({ success: false, message: "Token tidak ditemukan" });
    }

    const pengguna = await prisma.pengguna.findUnique({
      where: { id: klaim.sub },
      select: { id: true, nama: true, nim: true, email: true, role: true, createdAt: true },
    });

    if (!pengguna) {
      return response.status(404).json({ success: false, message: "Pengguna tidak ditemukan" });
    }

    return response.status(200).json({
      success: true,
      message: "Profil berhasil diambil",
      data: pengguna,
    });
  } catch (error) {
    next(error);
  }
};

/** GET /protected/pengguna — Mengambil daftar seluruh pengguna (hanya role admin/dosen). */
export const handlerDaftarPengguna: RequestHandler = async (_request, response, next) => {
  try {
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
  } catch (error) {
    next(error);
  }
};

/** GET /protected/staf — Ringkasan rekapitulasi absensi khusus role staf/pengurus/admin/dosen. */
export const handlerRingkasanStaf: RequestHandler = async (_request, response, next) => {
  try {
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
  } catch (error) {
    next(error);
  }
};

