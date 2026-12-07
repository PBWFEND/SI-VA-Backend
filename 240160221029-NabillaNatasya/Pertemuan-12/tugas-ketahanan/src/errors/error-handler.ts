/**
 * Pertemuan 12 — Centralized Error Handler Express.
 * Memisahkan operational error (AppError, Prisma, body-parser, JWT) dan programming error (500 INTERNAL)
 * serta mencegah kebocoran stack trace ke client.
 */

import type { ErrorRequestHandler } from "express";
import { AppError, type KodeError } from "./app-error.ts";
import { logger } from "../logger/logger.ts";
import type { RequestBerId } from "../middleware/request-context.middleware.ts";

interface ResponsErrorTerpetakan {
  statusCode: number;
  code: KodeError;
  message: string;
  details?: unknown;
  isOperational: boolean;
}

const petakanPrismaError = (err: unknown): ResponsErrorTerpetakan | null => {
  if (typeof err !== "object" || err === null) {
    return null;
  }

  const record = err as { code?: unknown; meta?: { target?: unknown }; name?: unknown };
  if (typeof record.code !== "string") {
    return null;
  }

  if (record.code === "P2002") {
    const target = record.meta?.target;
    let message = "Data dengan nilai unik yang sama sudah terdaftar";
    if (Array.isArray(target) && target.includes("nim")) {
      message = "NIM sudah terdaftar";
    } else if (Array.isArray(target) && target.includes("email")) {
      message = "Email sudah terdaftar";
    }
    return {
      statusCode: 409,
      code: "CONFLICT",
      message,
      isOperational: true,
    };
  }

  if (record.code === "P2025") {
    return {
      statusCode: 404,
      code: "NOT_FOUND",
      message: "Data yang dicari tidak ditemukan",
      isOperational: true,
    };
  }

  return null;
};

const petakanBodyParserError = (err: unknown): ResponsErrorTerpetakan | null => {
  if (typeof err !== "object" || err === null) {
    return null;
  }

  const bodyErr = err as { type?: unknown; status?: unknown };

  if (bodyErr.type === "entity.too.large") {
    return {
      statusCode: 413,
      code: "VALIDATION_ERROR",
      message: "Ukuran body melebihi batas maksimal 100kb",
      isOperational: true,
    };
  }

  if (
    bodyErr.type === "entity.parse.failed" ||
    (err instanceof SyntaxError && bodyErr.status === 400 && "body" in bodyErr)
  ) {
    return {
      statusCode: 400,
      code: "VALIDATION_ERROR",
      message: "Body harus berupa JSON yang valid",
      isOperational: true,
    };
  }

  return null;
};

const petakanError = (err: unknown): ResponsErrorTerpetakan => {
  if (err instanceof AppError) {
    return {
      statusCode: err.statusCode,
      code: err.code,
      message: err.message,
      ...(err.details !== undefined ? { details: err.details } : {}),
      isOperational: true,
    };
  }

  const bodyMapped = petakanBodyParserError(err);
  if (bodyMapped) {
    return bodyMapped;
  }

  const prismaMapped = petakanPrismaError(err);
  if (prismaMapped) {
    return prismaMapped;
  }

  if (err instanceof Error && (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError")) {
    return {
      statusCode: 401,
      code: "UNAUTHORIZED",
      message: "Token tidak valid atau kedaluwarsa",
      isOperational: true,
    };
  }

  return {
    statusCode: 500,
    code: "INTERNAL",
    message: "Terjadi kesalahan pada server",
    isOperational: false,
  };
};

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  const requestId = (req as RequestBerId).requestId ?? "-";
  const hasil = petakanError(err);

  if (hasil.isOperational) {
    logger.warn("kesalahan operasional", {
      requestId,
      method: req.method,
      path: req.originalUrl,
      statusCode: hasil.statusCode,
      code: hasil.code,
      message: hasil.message,
    });
  } else {
    const errObj = err instanceof Error ? err : new Error(String(err));
    logger.error("kesalahan internal tak terduga", {
      requestId,
      method: req.method,
      path: req.originalUrl,
      statusCode: 500,
      code: "INTERNAL",
      errName: errObj.name,
      errMessage: errObj.message,
      stack: errObj.stack,
    });
  }

  return res.status(hasil.statusCode).json({
    success: false,
    code: hasil.code,
    message: hasil.message,
    ...(hasil.details !== undefined ? { details: hasil.details } : {}),
    requestId,
  });
};
