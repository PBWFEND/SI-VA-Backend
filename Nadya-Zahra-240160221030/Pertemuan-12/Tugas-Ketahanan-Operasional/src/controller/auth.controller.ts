import type { RequestHandler } from "express";
import type { RequestTerautentikasi } from "../middleware/auth.middleware.ts";
import * as authService from "../service/auth.service.ts";
import { validasiLogin, validasiRegister } from "../validation/auth.validation.ts";

export const handlerRegister: RequestHandler = async (request, response) => {
  const input = validasiRegister(request.body);
  const user = await authService.register(input);
  const requestId = (request as RequestTerautentikasi).requestId ?? "-";

  response.status(201).json({
    success: true,
    message: "Registrasi akun berhasil",
    data: user,
    requestId,
  });
};

export const handlerLogin: RequestHandler = async (request, response) => {
  const input = validasiLogin(request.body);
  const hasil = await authService.login(input);
  const requestId = (request as RequestTerautentikasi).requestId ?? "-";

  response.setHeader("Cache-Control", "no-store");
  response.status(200).json({
    success: true,
    message: "Login berhasil",
    data: hasil,
    requestId,
  });
};

export const handlerMe: RequestHandler = async (request, response) => {
  const req = request as RequestTerautentikasi;
  const user = await authService.getProfileById(req.klaim!.sub);

  response.setHeader("Cache-Control", "no-store");
  response.status(200).json({
    success: true,
    message: "Profil pengguna berhasil ditampilkan",
    data: user,
    requestId: req.requestId ?? "-",
  });
};
