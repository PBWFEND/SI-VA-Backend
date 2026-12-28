/**
 * Error handler terpusat (Pertemuan 12).
 * Memetakan AppError, error body parser Express, Prisma P2002/P2025,
 * dan error tak dikenal menjadi response JSON seragam tanpa membocorkan detail internal.
 */

import type { ErrorRequestHandler } from "express";
import { Prisma } from "../../generated/prisma/client.ts";
import { logger } from "../logger/logger.ts";
import { AppError, type KodeError } from "./app-error.ts";
import type { RequestBerId } from "../middleware/request-context.middleware.ts";

interface MuatanError {
  statusCode: number;
  code: KodeError;
  message: string;
  details?: unknown;
}

const dariAppError = (error: AppError): MuatanError => ({
  statusCode: error.statusCode,
  code: error.code,
  message: error.message,
  ...(error.details !== undefined ? { details: error.details } : {}),
});

const dariBodyParser = (error: Error): MuatanError | undefined => {
  const tipe = (error as Error & { type?: string }).type;
  if (tipe === "entity.parse.failed" || (error instanceof SyntaxError && "body" in error)) {
    return { statusCode: 400, code: "VALIDATION_ERROR", message: "Body JSON tidak valid" };
  }
  if (tipe === "entity.too.large" || (error as Error & { status?: number }).status === 413) {
    return {
      statusCode: 413,
      code: "VALIDATION_ERROR",
      message: "Ukuran request payload terlalu besar. Maksimal 10KB diizinkan.",
    };
  }
  return undefined;
};

const dariPrisma = (error: unknown): MuatanError | undefined => {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError)) return undefined;
  if (error.code === "P2002") {
    return {
      statusCode: 409,
      code: "CONFLICT",
      message: "Data dengan nilai unik tersebut sudah ada",
    };
  }
  if (error.code === "P2025") {
    return {
      statusCode: 404,
      code: "NOT_FOUND",
      message: "Resource tidak ditemukan",
    };
  }
  return undefined;
};

const petakan = (error: unknown): MuatanError => {
  if (error instanceof AppError) {
    if (!error.isOperational && error.statusCode >= 500) {
      return { statusCode: 500, code: "INTERNAL", message: "Terjadi kesalahan internal pada server" };
    }
    return dariAppError(error);
  }

  if (error instanceof Error) {
    const parserErr = dariBodyParser(error);
    if (parserErr) return parserErr;
  }

  const prismaErr = dariPrisma(error);
  if (prismaErr) return prismaErr;

  return {
    statusCode: 500,
    code: "INTERNAL",
    message: "Terjadi kesalahan internal pada server",
  };
};

export const errorHandler: ErrorRequestHandler = (error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  const requestId = (req as RequestBerId).requestId ?? "-";
  const muatan = petakan(error);

  const konteks = {
    requestId,
    method: req.method,
    path: req.originalUrl,
    status: muatan.statusCode,
    code: muatan.code,
    ...(error instanceof Error ? { errorName: error.name } : {}),
  };

  if (muatan.statusCode >= 500) {
    logger.error("request gagal", {
      ...konteks,
      stack: error instanceof Error ? error.stack : undefined,
    });
  } else {
    logger.warn("request ditolak", konteks);
  }

  res.status(muatan.statusCode).json({
    success: false,
    code: muatan.code,
    message: muatan.message,
    ...(muatan.details !== undefined ? { details: muatan.details } : {}),
    requestId,
  });
};

export default errorHandler;
