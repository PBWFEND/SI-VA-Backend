import type { RequestHandler } from "express";
import { authService } from "../service/auth.service.ts";
import { unauthorizedError } from "../errors/app-error.ts";
import {
  validasiLogin,
  validasiRegister,
} from "../validation/perpustakaan.validation.ts";
import type { RequestDenganKonteks } from "../middleware/request-context.middleware.ts";

const reqId = (req: unknown): string => (req as RequestDenganKonteks).requestId ?? "-";

export const register: RequestHandler = async (req, res) => {
  const payload = validasiRegister(req.body);
  const pengguna = await authService.register(payload);

  return res.status(201).json({
    success: true,
    message: "Registrasi berhasil",
    data: pengguna,
    requestId: reqId(req),
  });
};

export const login: RequestHandler = async (req, res) => {
  const payload = validasiLogin(req.body);
  const hasil = await authService.login(payload.email, payload.password);
  if (!hasil) {
    throw unauthorizedError("Email atau password salah");
  }

  return res.status(200).json({
    success: true,
    message: "Login berhasil",
    data: hasil,
    requestId: reqId(req),
  });
};

export const authController = {
  register,
  login,
};

export default authController;
