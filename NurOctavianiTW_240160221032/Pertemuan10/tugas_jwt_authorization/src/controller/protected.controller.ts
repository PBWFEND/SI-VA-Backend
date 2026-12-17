import type { Response, NextFunction } from "express";
import type { RequestTerautentikasi } from "../middleware/auth.middleware.ts";
import { authService } from "../service/auth.service.ts";
import { NotFoundError } from "../service/buku.service.ts";

export const getMe = async (
  req: RequestTerautentikasi,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.klaim?.sub;
    if (!userId) {
      return res.status(401).json({ success: false, message: "Token tidak valid" });
    }
    const pengguna = await authService.findProfilById(userId);
    return res.status(200).json({
      success: true,
      message: "Profil pengguna berhasil diambil",
      data: pengguna,
    });
  } catch (error) {
    if (error instanceof NotFoundError) {
      return res.status(404).json({ success: false, message: error.message });
    }
    next(error);
  }
};

export const getAreaPetugas = (req: RequestTerautentikasi, res: Response) => {
  return res.status(200).json({
    success: true,
    message: "Akses area operasional petugas perpustakaan berhasil",
    data: {
      penggunaId: req.klaim?.sub,
      role: req.klaim?.role,
    },
  });
};

export const getDaftarPengguna = async (
  _req: RequestTerautentikasi,
  res: Response,
  next: NextFunction
) => {
  try {
    const data = await authService.findAllPengguna();
    return res.status(200).json({
      success: true,
      total: data.length,
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const protectedController = {
  getMe,
  getAreaPetugas,
  getDaftarPengguna,
};

export default protectedController;
