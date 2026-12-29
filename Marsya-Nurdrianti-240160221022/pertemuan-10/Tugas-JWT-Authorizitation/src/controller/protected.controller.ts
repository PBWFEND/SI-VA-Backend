import type { NextFunction, Response } from "express";
import type { RequestTerautentikasi } from "../middleware/auth.middleware.ts";
import { getPublicUserById, listPublicUsers } from "../service/auth.service.ts";
import { absensiService } from "../service/absensi.service.ts";

export async function getMe(
  req: RequestTerautentikasi,
  res: Response,
  next: NextFunction
) {
  try {
    const userId = req.klaim?.sub;
    if (typeof userId !== "number") {
      return res.status(401).json({
        success: false,
        message: "Token tidak valid",
      });
    }

    const user = await getPublicUserById(userId);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Akun pengguna tidak ditemukan",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profil pengguna berhasil diambil",
      data: user,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getAllPengguna(
  _req: RequestTerautentikasi,
  res: Response,
  next: NextFunction
) {
  try {
    const users = await listPublicUsers();
    return res.status(200).json({
      success: true,
      message: "Daftar pengguna berhasil diambil",
      data: users,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getRekapAbsensiStaf(
  _req: RequestTerautentikasi,
  res: Response,
  next: NextFunction
) {
  try {
    const semuaAbsensi = await absensiService.findAll();
    const ringkasan = {
      totalCatatan: semuaAbsensi.length,
      hadir: semuaAbsensi.filter((item) => item.status === "Hadir").length,
      izin: semuaAbsensi.filter((item) => item.status === "Izin").length,
      sakit: semuaAbsensi.filter((item) => item.status === "Sakit").length,
      alpa: semuaAbsensi.filter((item) => item.status === "Alpa").length,
    };

    return res.status(200).json({
      success: true,
      message: "Rekap absensi khusus staf berhasil diambil",
      data: ringkasan,
    });
  } catch (error) {
    return next(error);
  }
}
