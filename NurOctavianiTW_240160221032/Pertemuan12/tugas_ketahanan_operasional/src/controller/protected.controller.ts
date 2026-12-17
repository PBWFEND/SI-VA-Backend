import type { Response } from "express";
import type { RequestTerautentikasi } from "../middleware/auth.middleware.ts";
import { authService } from "../service/auth.service.ts";
import { unauthorizedError } from "../errors/app-error.ts";

export const getMe = async (req: RequestTerautentikasi, res: Response) => {
  const userId = req.klaim?.sub;
  if (!userId) {
    throw unauthorizedError("Token tidak valid");
  }
  const pengguna = await authService.findProfilById(userId);
  return res.status(200).json({
    success: true,
    message: "Profil pengguna berhasil diambil",
    data: pengguna,
    requestId: req.requestId ?? "-",
  });
};

export const getAreaPetugas = (req: RequestTerautentikasi, res: Response) => {
  return res.status(200).json({
    success: true,
    message: "Akses area operasional petugas perpustakaan berhasil",
    data: {
      penggunaId: req.klaim?.sub,
      role: req.klaim?.role,
    },
    requestId: req.requestId ?? "-",
  });
};

export const getDaftarPengguna = async (req: RequestTerautentikasi, res: Response) => {
  const data = await authService.findAllPengguna();
  return res.status(200).json({
    success: true,
    total: data.length,
    data,
    requestId: req.requestId ?? "-",
  });
};

export const protectedController = {
  getMe,
  getAreaPetugas,
  getDaftarPengguna,
};

export default protectedController;
