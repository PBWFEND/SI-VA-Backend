import type { NextFunction, Request, Response } from "express";
import { AppError, notFoundError } from "../errors/app-error.ts";
import { logger } from "../logger/logger.ts";

export function notFoundMiddleware(req: Request, _res: Response, next: NextFunction): void {
  next(notFoundError(`Endpoint ${req.method} ${req.path} tidak ditemukan`));
}

export function mapPrismaError(err: unknown): AppError | undefined {
  if (!err || typeof err !== "object" || !("code" in err)) return undefined;
  const code = String((err as { code: unknown }).code);
  if (code === "P2002") {
    return new AppError(409, "CONFLICT", "Data bertentangan dengan data yang sudah ada");
  }
  if (code === "P2025") {
    return new AppError(404, "NOT_FOUND", "Data tidak ditemukan");
  }
  if (code === "P2003") {
    return new AppError(400, "VALIDATION_ERROR", "Relasi data tidak valid");
  }
  if (code.startsWith("P1") || code.startsWith("P2")) {
    return new AppError(500, "DATABASE_ERROR", "Terjadi kesalahan saat mengakses database");
  }
  return undefined;
}

export function errorHandler(err: unknown, req: Request, res: Response, next: NextFunction): void {
  if (res.headersSent) {
    next(err);
    return;
  }

  let error: AppError;
  if (err instanceof AppError) {
    error = err;
  } else if (err instanceof SyntaxError && typeof err === "object" && err !== null && "body" in err) {
    error = new AppError(400, "VALIDATION_ERROR", "Format JSON tidak valid");
  } else if (
    typeof err === "object" &&
    err !== null &&
    "type" in err &&
    (err as { type: unknown }).type === "entity.too.large"
  ) {
    error = new AppError(413, "PAYLOAD_TOO_LARGE", "Ukuran request body melebihi batas 100 KB");
  } else {
    const mapped = mapPrismaError(err);
    error = mapped ?? new AppError(500, "INTERNAL_ERROR", "Terjadi kesalahan pada server");
  }

  const requestId = String(res.getHeader("X-Request-Id") ?? res.locals["requestId"] ?? "-");
  const logFields: Record<string, unknown> = {
    requestId,
    method: req.method,
    path: req.originalUrl.split("?")[0],
    statusCode: error.statusCode,
    code: error.code,
    errorName: err instanceof Error ? err.name : "UnknownError",
  };

  if (err && typeof err === "object" && "code" in err && typeof (err as { code: unknown }).code === "string") {
    const rawCode = (err as { code: string }).code;
    if (/^P\d{4}$/.test(rawCode)) {
      logFields["prismaCode"] = rawCode;
    }
  }

  if (error.statusCode >= 500) {
    logger.error("http.error", logFields);
  } else {
    logger.warn("http.error", logFields);
  }

  const payload: Record<string, unknown> = {
    success: false,
    code: error.code,
    message: error.message,
    requestId,
  };
  if (error.details !== undefined) {
    payload["details"] = error.details;
  }

  res.status(error.statusCode).json(payload);
}
