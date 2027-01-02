import type { ErrorRequestHandler } from "express";
import { Prisma } from "@prisma/client";
import { AppError, type KodeError } from "./app-error.js";
import { logger } from "../logger/logger.js";

interface MuatanError {
  statusCode: number;
  code: KodeError;
  message: string;
  details?: unknown;
}

const dariAppError = (error: unknown): MuatanError | undefined => {
  if (!(error instanceof AppError)) return undefined;

  if (!error.isOperational || error.statusCode >= 500) {
    return {
      statusCode: error.statusCode,
      code: "INTERNAL",
      message: "Terjadi kesalahan pada server",
    };
  }

  return {
    statusCode: error.statusCode,
    code: error.code,
    message: error.message,
    details: error.details,
  };
};

const dariBodyParser = (error: unknown): MuatanError | undefined => {
  if (typeof error !== "object" || error === null) return undefined;
  const err = error as { status?: number; type?: string };

  if (err.type === "entity.too.large" || err.status === 413) {
    return {
      statusCode: 413,
      code: "VALIDATION_ERROR",
      message: "Ukuran request terlalu besar. Maksimal 10 KB.",
    };
  }

  if (
    err.type === "entity.parse.failed" ||
    (error instanceof SyntaxError && err.status === 400)
  ) {
    return {
      statusCode: 400,
      code: "VALIDATION_ERROR",
      message: "Body JSON tidak valid",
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

const petakan = (error: unknown): MuatanError =>
  dariAppError(error) ??
  dariBodyParser(error) ??
  dariPrisma(error) ?? {
    statusCode: 500,
    code: "INTERNAL",
    message: "Terjadi kesalahan pada server",
  };

export const errorHandler: ErrorRequestHandler = (
  error,
  request,
  response,
  next,
) => {
  if (response.headersSent) {
    return next(error);
  }

  const requestId = request.requestId ?? "-";
  const muatan = petakan(error);

  const konteks = {
    requestId,
    method: request.method,
    path: request.originalUrl,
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

  response.status(muatan.statusCode).json({
    success: false,
    code: muatan.code,
    message: muatan.message,
    ...(muatan.details !== undefined ? { details: muatan.details } : {}),
    requestId,
  });
};
