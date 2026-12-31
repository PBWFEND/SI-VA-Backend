import type { RequestHandler } from "express";
import type { RequestTerautentikasi } from "../middleware/auth.middleware.ts";
import * as authService from "../service/auth.service.ts";
import { validasiLogin, validasiRegister } from "../validation/auth.validation.ts";

export const handlerRegister: RequestHandler = async (request, response) => {
  const input = validasiRegister(request.body);
  const user = await authService.register(input);

  response.status(201).json({
    success: true,
    message: "Registrasi akun berhasil",
    data: user,
  });
};

export const handlerLogin: RequestHandler = async (request, response) => {
  const input = validasiLogin(request.body);
  const hasil = await authService.login(input);

  response.status(200).json({
    success: true,
    message: "Login berhasil",
    data: hasil,
  });
};

export const handlerMe: RequestHandler = async (request, response) => {
  const req = request as RequestTerautentikasi;
  const user = await authService.getProfileById(req.klaim!.sub);

  response.status(200).json({
    success: true,
    message: "Profil pengguna berhasil ditampilkan",
    data: user,
  });
};

export const handlerPengurusEksklusif: RequestHandler = (request, response) => {
  const req = request as RequestTerautentikasi;
  response.status(200).json({
    success: true,
    message: "Akses khusus role pengurus berhasil diverifikasi",
    data: {
      penggunaId: req.klaim!.sub,
      role: req.klaim!.role,
      area: "Panel Operasional Pengurus Absensi",
    },
  });
};

export const handlerStafEksklusif: RequestHandler = (request, response) => {
  const req = request as RequestTerautentikasi;
  response.status(200).json({
    success: true,
    message: "Akses khusus role staf berhasil diverifikasi",
    data: {
      penggunaId: req.klaim!.sub,
      role: req.klaim!.role,
      area: "Panel Operasional Staf Absensi",
    },
  });
};
