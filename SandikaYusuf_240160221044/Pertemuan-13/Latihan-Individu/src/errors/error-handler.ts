import type { ErrorRequestHandler } from "express";
import { AppError, type KodeError } from "./app-error.ts";
import type { RequestBerId } from "../middleware/request-context.middleware.ts";

interface MuatanError {
  statusCode: number;
  code: KodeError;
  message: string;
  details?: unknown;
}

const petakan = (error: unknown): MuatanError => {
  if (error instanceof AppError) {
    return {
      statusCode: error.statusCode,
      code: error.code,
      message: error.message,
      ...(error.details !== undefined ? { details: error.details } : {}),
    };
  }
  if (error instanceof Error && (error as Error & { type?: string }).type === "entity.parse.failed") {
    return { statusCode: 400, code: "VALIDATION_ERROR", message: "Body JSON tidak valid" };
  }
  return { statusCode: 500, code: "INTERNAL", message: "Terjadi kesalahan pada server" };
};

export const errorHandler: ErrorRequestHandler = (error, req, res, _next) => {
  const requestId = (req as RequestBerId).requestId ?? "-";
  const muatan = petakan(error);
  res.status(muatan.statusCode).json({
    success: false,
    code: muatan.code,
    message: muatan.message,
    ...(muatan.details !== undefined ? { details: muatan.details } : {}),
    requestId,
  });
};
