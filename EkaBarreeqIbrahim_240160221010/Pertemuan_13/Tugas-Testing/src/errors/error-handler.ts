import type { ErrorRequestHandler } from "express";
import { AppError, type KodeError } from "./app-error.ts";
import type { RequestBerId } from "../middleware/request-context.middleware.ts";

type MuatanError = { statusCode: number; code: KodeError; message: string; details?: unknown };

const petakan = (error: unknown): MuatanError => {
  if (error instanceof AppError) {
    return {
      statusCode: error.statusCode,
      code: error.code,
      message: error.message,
      ...(error.details !== undefined ? { details: error.details } : {}),
    };
  }
  if (error instanceof Error) {
    const tipe = (error as Error & { type?: string }).type;
    if (tipe === "entity.parse.failed") return { statusCode: 400, code: "VALIDATION_ERROR", message: "Body JSON tidak valid" };
    if (tipe === "entity.too.large") return { statusCode: 413, code: "VALIDATION_ERROR", message: "Ukuran body melebihi batas" };
  }
  return { statusCode: 500, code: "INTERNAL", message: "Terjadi kesalahan pada server" };
};

export const errorHandler: ErrorRequestHandler = (error, request, response, _next) => {
  const requestId = (request as RequestBerId).requestId ?? "-";
  const muatan = petakan(error);
  if (process.env.NODE_ENV !== "test" && muatan.statusCode >= 500) {
    console.error(`[${requestId}]`, error);
  }
  response.status(muatan.statusCode).json({
    success: false,
    code: muatan.code,
    message: muatan.message,
    ...(muatan.details !== undefined ? { details: muatan.details } : {}),
    requestId,
  });
};
