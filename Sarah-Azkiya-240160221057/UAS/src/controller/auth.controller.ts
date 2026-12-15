import type { RequestHandler } from "express";
import { authService } from "../service/auth.service.ts";
import { validasiLogin, validasiRegister } from "../validation/perpustakaan.validation.ts";
import type { RequestBerId } from "../middleware/request-context.middleware.ts";

export const handlerRegister: RequestHandler = async (req, res) => {
  const input = validasiRegister(req.body);
  const user = await authService.register(input);
  res.status(201).json({
    success: true,
    message: "Registrasi pengguna berhasil",
    data: user,
    requestId: (req as RequestBerId).requestId ?? "-",
  });
};

export const handlerLogin: RequestHandler = async (req, res) => {
  const input = validasiLogin(req.body);
  const result = await authService.login(input);
  res.status(200).json({
    success: true,
    message: "Login berhasil",
    data: result,
    requestId: (req as RequestBerId).requestId ?? "-",
  });
};

export const handlerMe: RequestHandler = async (req, res) => {
  const user = await authService.getMe(req.user!.sub);
  res.status(200).json({
    success: true,
    message: "Profil pengguna aktif",
    data: user,
    requestId: (req as RequestBerId).requestId ?? "-",
  });
};
