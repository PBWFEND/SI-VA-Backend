import type { ErrorRequestHandler } from "express";
import { Prisma } from "../../prisma/generated/client.ts";
import { AppError, type KodeError } from "./app-error.ts";
import { logger } from "../logger/logger.ts";
import type { RequestBerId } from "../middleware/request-context.middleware.ts";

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

const dariBodyParser = (error: unknown): MuatanError | undefined => {
  if (typeof error !== "object" || error === null || !("type" in error)) {
    return undefined;
  }
  const tipe = (error as { type?: string }).type;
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
      message: "Ukuran body melebihi batas maksimal 100 KB",
    };
  }
  return undefined;
};

export function petakanError(error: unknown): MuatanError {
  if (error instanceof AppError) {
    return {
      statusCode: error.statusCode,
      code: error.code,
      message: error.message,
      details: error.details,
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
}

export const errorHandler: ErrorRequestHandler = (error, req, res, _next) => {
  const requestId = (req as RequestBerId).requestId ?? "-";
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

  res.status(muatan.statusCode).json({
    success: false,
    code: muatan.code,
    message: muatan.message,
    ...(muatan.details !== undefined ? { details: muatan.details } : {}),
    requestId,
  });
};
