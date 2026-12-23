import type { ErrorRequestHandler } from "express";
import { Prisma } from "../../generated/prisma/client.ts";
import { logger } from "../logger/logger.ts";
import type { RequestBerId } from "../middleware/request-context.middleware.ts";
import { AppError, type KodeError } from "./app-error.ts";

interface MuatanError {
  statusCode: number;
  code: KodeError;
  message: string;
  details?: unknown;
}

const dariBodyParser = (error: unknown): MuatanError | undefined => {
  if (typeof error !== "object" || error === null) return undefined;
  const err = error as { type?: unknown; status?: unknown; statusCode?: unknown };

  if (err.type === "entity.parse.failed" || (error instanceof SyntaxError && err.status === 400)) {
    return {
      statusCode: 400,
      code: "VALIDATION_ERROR",
      message: "Format JSON tidak valid",
    };
  }

  if (err.type === "entity.too.large" || err.status === 413 || err.statusCode === 413) {
    return {
      statusCode: 413,
      code: "VALIDATION_ERROR",
      message: "Ukuran body JSON melebihi batas maksimum 100kb",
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

  if (error.code === "P2003") {
    return {
      statusCode: 409,
      code: "CONFLICT",
      message: "Operasi melanggar relasi data",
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

  const bodyError = dariBodyParser(error);
  if (bodyError !== undefined) return bodyError;

  const prismaError = dariPrisma(error);
  if (prismaError !== undefined) return prismaError;

  return {
    statusCode: 500,
    code: "INTERNAL",
    message: "Terjadi kesalahan pada server",
  };
};

export const errorHandler: ErrorRequestHandler = (error, request, response, next) => {
  if (response.headersSent) {
    next(error);
    return;
  }

  const requestId = (request as RequestBerId).requestId ?? "-";
  const muatan = petakanError(error);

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
