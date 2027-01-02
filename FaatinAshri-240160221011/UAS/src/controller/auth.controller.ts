/**
 * Controller autentikasi.
 */

import type { Request, RequestHandler } from "express";
import { registerUser, loginUser, ambilUserById } from "../service/auth.service.ts";
import { validasiLogin, validasiRegister } from "../validation/auth.validation.ts";
import type { RequestAuth } from "../middleware/auth.middleware.ts";
import type { RequestBerId } from "../middleware/request-context.middleware.ts";
import { unauthorizedError } from "../errors/app-error.ts";

const idRequest = (request: Request): string => (request as RequestBerId).requestId ?? "-";

export const handlerRegister: RequestHandler = (request, response) => {
  const data = validasiRegister(request.body);
  const hasil = registerUser(data);
  response.status(201).json({
    success: true,
    message: "Registrasi berhasil",
    data: hasil,
    requestId: idRequest(request),
  });
};

export const handlerLogin: RequestHandler = (request, response) => {
  const data = validasiLogin(request.body);
  const hasil = loginUser(data);
  response.status(200).json({
    success: true,
    message: "Login berhasil",
    data: hasil,
    requestId: idRequest(request),
  });
};

export const handlerMe: RequestHandler = (request, response) => {
  const auth = (request as RequestAuth).user;
  if (!auth) throw unauthorizedError();
  const user = ambilUserById(auth.sub);
  if (!user) throw unauthorizedError("User tidak ditemukan");
  response.status(200).json({
    success: true,
    message: "Profil pengguna",
    data: user,
    requestId: idRequest(request),
  });
};
