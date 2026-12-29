import { randomUUID } from "node:crypto";
import type { Request, Response, NextFunction } from "express";
import { AppError } from "./errors.ts";
import { log } from "./logger.ts";

export function requestContext(req: Request, res: Response, next: NextFunction) {
  const incoming = req.header("x-request-id");
  const requestId = incoming && /^[\w.-]{1,100}$/.test(incoming) ? incoming : randomUUID();
  const started = process.hrtime.bigint();
  res.setHeader("X-Request-Id", requestId);
  res.on("finish", () => {
    const durationMs = Number(process.hrtime.bigint() - started) / 1e6;
    log("info", "http.request", {
      requestId,
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      durationMs: Number(durationMs.toFixed(2)),
    });
  });
  next();
}

export function notFound(_req: Request, _res: Response, next: NextFunction) {
  next(new AppError(404, "NOT_FOUND", "Endpoint tidak ditemukan"));
}

export function prismaError(err: unknown): AppError | undefined {
  if (!err || typeof err !== "object" || !("code" in err)) return;
  const code = String((err as { code: unknown }).code);
  if (code === "P2002") return new AppError(409, "CONFLICT", "Data bertentangan dengan data yang sudah ada");
  if (code === "P2025") return new AppError(404, "NOT_FOUND", "Data tidak ditemukan");
  if (code === "P2003") return new AppError(400, "VALIDATION_ERROR", "Relasi data tidak valid");
  if (code.startsWith("P1") || code.startsWith("P2")) {
    return new AppError(500, "DATABASE_ERROR", "Terjadi kesalahan saat mengakses database");
  }
}

export function errorHandler(err: unknown, req: Request, res: Response, next: NextFunction) {
  if (res.headersSent) return next(err);
  let error: AppError;
  if (err instanceof AppError) error = err;
  else if (err instanceof SyntaxError && "body" in err) {
    error = new AppError(400, "VALIDATION_ERROR", "Format JSON tidak valid");
  } else if (prismaError(err)) {
    error = prismaError(err)!;
  } else {
    error = new AppError(500, "INTERNAL_ERROR", "Terjadi kesalahan pada server");
  }

  const requestId = res.getHeader("X-Request-Id");
  log(error.statusCode >= 500 ? "error" : "warn", "http.error", {
    requestId,
    method: req.method,
    path: req.path,
    statusCode: error.statusCode,
    code: error.code,
    errorName: err instanceof Error ? err.name : "UnknownError",
    prismaCode: err && typeof err === "object" && "code" in err ? (err as { code: unknown }).code : undefined,
  });

  const payload: Record<string, unknown> = {
    success: false,
    code: error.code,
    message: error.message,
    requestId,
  };
  if (error.details !== undefined) {
    payload.details = error.details;
  }

  res.status(error.statusCode).json(payload);
}
