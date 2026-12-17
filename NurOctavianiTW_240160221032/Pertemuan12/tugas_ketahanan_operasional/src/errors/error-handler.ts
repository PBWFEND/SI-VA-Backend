import type { ErrorRequestHandler } from "express";
import { Prisma } from "../../prisma/generated/client.ts";
import { AppError, type KodeError } from "./app-error.ts";
import { logger } from "../logger/logger.ts";
import type { RequestDenganKonteks } from "../middleware/request-context.middleware.ts";

interface MuatanError {
  statusCode: number;
  code: KodeError;
  message: string;
  details?: unknown;
}

const dariPrisma = (error: unknown): MuatanError | undefined => {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError)) {
    return undefined;
  }
  if (error.code === "P2002") {
    return {
      statusCode: 409,
      code: "CONFLICT",
      message: "Data dengan nilai unik tersebut sudah terdaftar",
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

const dariBodyParser = (error: unknown): MuatanError | undefined => {
  if (typeof error !== "object" || error === null) {
    return undefined;
  }
  const errObj = error as { type?: unknown };
  if (errObj.type === "entity.parse.failed") {
    return {
      statusCode: 400,
      code: "VALIDATION_ERROR",
      message: "Body JSON tidak valid",
    };
  }
  if (errObj.type === "entity.too.large") {
    return {
      statusCode: 413,
      code: "PAYLOAD_TOO_LARGE",
      message: "Ukuran request body melebihi batas 100kb",
    };
  }
  return undefined;
};

const petakanError = (error: unknown): MuatanError => {
  if (error instanceof AppError) {
    return {
      statusCode: error.statusCode,
      code: error.code,
      message: error.message,
      ...(error.details !== undefined ? { details: error.details } : {}),
    };
  }

  const prismaMapped = dariPrisma(error);
  if (prismaMapped) return prismaMapped;

  const bodyMapped = dariBodyParser(error);
  if (bodyMapped) return bodyMapped;

  return {
    statusCode: 500,
    code: "INTERNAL",
    message: "Terjadi kesalahan pada server",
  };
};

/**
 * Error handler terpusat Express: memetakan status/kode, menulis log terstruktur, dan mencegah kebocoran internal.
 */
export const errorHandler: ErrorRequestHandler = (error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  const requestId = (req as RequestDenganKonteks).requestId ?? "-";
  const muatan = petakanError(error);

  const konteks = {
    requestId,
    method: req.method,
    path: req.originalUrl,
    statusCode: muatan.statusCode,
    code: muatan.code,
    ...(error instanceof Error ? { errorName: error.name } : {}),
  };

  if (muatan.statusCode >= 500) {
    logger.error("request gagal", {
      ...konteks,
      errorMessage: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    });
  } else {
    logger.warn("request ditolak", konteks);
  }

  return res.status(muatan.statusCode).json({
    success: false,
    code: muatan.code,
    message: muatan.message,
    ...(muatan.details !== undefined ? { details: muatan.details } : {}),
    requestId,
  });
};
