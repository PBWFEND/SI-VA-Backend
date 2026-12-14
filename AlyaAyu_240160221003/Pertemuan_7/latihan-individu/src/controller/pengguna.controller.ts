import type { Request, Response } from "express";
import * as penggunaService from "../service/pengguna.service.ts";

const sendSuccess = (response: Response, statusCode: number, message: string, data: unknown) => {
  return response.status(statusCode).json({ success: true, message, data });
};

const sendError = (response: Response, statusCode: number, message: string, details?: unknown) => {
  return response.status(statusCode).json({ success: false, message, ...(details && { details }) });
};

const validasiCreatePengguna = (body: Record<string, unknown>): string[] => {
  const errors: string[] = [];
  const { nim, nama, email, role } = body;

  if (typeof nim !== "string" || nim.trim() === "") {
    errors.push("Field nim wajib diisi dan berupa teks tidak kosong");
  }
  if (typeof nama !== "string" || nama.trim() === "") {
    errors.push("Field nama wajib diisi dan berupa teks tidak kosong");
  }
  if (typeof email !== "string" || email.trim() === "") {
    errors.push("Field email wajib diisi");
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    errors.push("Format email tidak valid");
  }
  if (role !== undefined && (typeof role !== "string" || role.trim() === "")) {
    errors.push("Field role, bila dikirim, harus berupa teks tidak kosong");
  }

  return errors;
};

const isPrismaUniqueError = (error: unknown): boolean => {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code: string }).code === "P2002"
  );
};

export const handlerDaftarPengguna = async (request: Request, response: Response) => {
  const nimRaw = request.query.nim;
  const nimFilter = typeof nimRaw === "string" && nimRaw.trim() !== "" ? nimRaw.trim() : undefined;

  const data = await penggunaService.ambilDaftarPengguna(nimFilter);
  return sendSuccess(response, 200, "Daftar pengguna berhasil diambil", {
    total: data.length,
    data,
  });
};

export const handlerCreatePengguna = async (request: Request, response: Response) => {
  const rawBody = request.body;
  if (typeof rawBody !== "object" || rawBody === null || Array.isArray(rawBody)) {
    return sendError(response, 400, "Request body harus berupa objek JSON");
  }

  const body = rawBody as Record<string, unknown>;
  const errors = validasiCreatePengguna(body);
  if (errors.length > 0) {
    return sendError(response, 400, "Data pengguna tidak valid", errors);
  }

  const nim = typeof body.nim === "string" ? body.nim.trim() : "";
  const nama = typeof body.nama === "string" ? body.nama.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const role = typeof body.role === "string" ? body.role.trim() : undefined;

  try {
    const penggunaBaru = await penggunaService.buatPengguna({
      nim,
      nama,
      email,
      ...(role !== undefined && { role }),
    });
    return sendSuccess(response, 201, "Pengguna berhasil ditambahkan", penggunaBaru);
  } catch (error) {
    if (isPrismaUniqueError(error)) {
      return sendError(response, 409, "NIM atau email sudah terdaftar");
    }
    throw error;
  }
};

export const handlerDeletePengguna = async (request: Request, response: Response) => {
  const nimRaw = request.params.nim;
  if (typeof nimRaw !== "string" || nimRaw.trim() === "") {
    return sendError(response, 400, "Parameter nim tidak valid");
  }

  const nim = nimRaw.trim();
  const ada = await penggunaService.ambilPenggunaByNim(nim);
  if (!ada) {
    return sendError(response, 404, "Pengguna tidak ditemukan");
  }

  await penggunaService.hapusPenggunaByNim(nim);
  return response.status(204).send();
};
