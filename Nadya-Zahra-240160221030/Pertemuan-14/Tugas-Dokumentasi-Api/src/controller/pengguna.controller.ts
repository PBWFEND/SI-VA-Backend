import type { RequestHandler } from "express";
import { validationError } from "../errors/app-error.ts";
import type { RequestTerautentikasi } from "../middleware/auth.middleware.ts";
import * as penggunaService from "../service/pengguna.service.ts";
import { validasiUbahRole } from "../validation/auth.validation.ts";

export const handlerListPengguna: RequestHandler = async (request, response) => {
  const users = await penggunaService.findAllPengguna();
  const requestId = (request as RequestTerautentikasi).requestId ?? "-";

  response.setHeader("Cache-Control", "no-store");
  response.status(200).json({
    success: true,
    message: "Daftar pengguna berhasil ditampilkan",
    data: users,
    requestId,
  });
};

export const handlerUpdateRole: RequestHandler = async (request, response) => {
  const rawId = request.params.id;
  if (typeof rawId !== "string" || !/^\d+$/.test(rawId)) {
    throw validationError(["Parameter id pengguna harus berupa bilangan bulat positif"]);
  }
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw validationError(["Parameter id pengguna tidak valid"]);
  }

  const role = validasiUbahRole(request.body);
  const updated = await penggunaService.updateRolePengguna(id, role);
  const requestId = (request as RequestTerautentikasi).requestId ?? "-";

  response.status(200).json({
    success: true,
    message: "Role pengguna berhasil diperbarui",
    data: updated,
    requestId,
  });
};
