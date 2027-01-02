/**
 * Error handler terpusat untuk API Perpustakaan.
 * Menjaga bentuk response error tetap konsisten.
 * Detail internal server tidak dibocorkan ke client.
 */

import type { ErrorRequestHandler } from "express";
import type { RequestBerId } from "../middleware/request-context.middleware.ts";
import { AppError, type KodeError } from "./app-error.ts";

type MuatanError = {
  statusCode: number;
  code: KodeError;
  message: string;
  details?: unknown;
};

const dariAppError = (error: AppError): MuatanError => ({
  statusCode: error.statusCode,
  code: error.code,
  message: error.message,
  ...(error.details !== undefined ? { details: error.details } : {}),
});

const dariBodyParser = (error: Error): MuatanError | undefined => {
  const tipe = (error as Error & { type?: string }).type;

  if (tipe === "entity.parse.failed") {
    return {
      statusCode: 400,
      code: "VALIDATION_ERROR",
      message: "Body JSON tidak valid",
    };
  }

  if (tipe === "entity.too.large") {
    return {
      statusCode: 413,
      code: "VALIDATION_ERROR",
      message: "Ukuran body melebihi batas",
    };
  }

  return undefined;
};

const dariPrisma = (error: unknown): MuatanError | undefined => {
  if (typeof error !== "object" || error === null || !("code" in error)) {
    return undefined;
  }

  const kode = (error as { code?: unknown }).code;

  if (kode === "P2002") {
    return {
      statusCode: 409,
      code: "CONFLICT",
      message: "Data buku sudah terdaftar",
    };
  }

  if (kode === "P2025") {
    return {
      statusCode: 404,
      code: "NOT_FOUND",
      message: "Data buku tidak ditemukan",
    };
  }

  return undefined;
};

const petakan = (error: unknown): MuatanError => {
  if (error instanceof AppError) return dariAppError(error);

  if (error instanceof Error) {
    const dariParser = dariBodyParser(error);
    if (dariParser !== undefined) return dariParser;
  }

  const hasilPrisma = dariPrisma(error);
  if (hasilPrisma !== undefined) return hasilPrisma;

  return {
    statusCode: 500,
    code: "INTERNAL",
    message: "Terjadi kesalahan pada server",
  };
};

export const errorHandler: ErrorRequestHandler = (
  error,
  request,
  response,
  _next,
) => {
  const requestId = (request as RequestBerId).requestId ?? "-";
  const muatan = petakan(error);

  if (process.env.NODE_ENV !== "test") {
    const baris = {
      waktu: new Date().toISOString(),
      tingkat: muatan.statusCode >= 500 ? "error" : "warn",
      pesan: muatan.message,
      requestId,
      statusCode: muatan.statusCode,
      code: muatan.code,
    };

    process.stderr.write(`${JSON.stringify(baris)}\n`);
  }

  response.status(muatan.statusCode).json({
    success: false,
    code: muatan.code,
    message: muatan.message,
    ...(muatan.details !== undefined ? { details: muatan.details } : {}),
    requestId,
  });
};
