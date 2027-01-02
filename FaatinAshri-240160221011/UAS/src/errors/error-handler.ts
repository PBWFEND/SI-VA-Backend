/**
 * Error handler terpusat.
 * Semua error dari route/middleware diarahkan ke sini agar bentuk respons konsisten.
 */

import type { NextFunction, Request, Response } from "express";
import { AppError } from "./app-error.ts";
import type { RequestBerId } from "../middleware/request-context.middleware.ts";

const ambilRequestId = (request: Request): string =>
  (request as RequestBerId).requestId ?? "-";

export const errorHandler = (
  err: unknown,
  request: Request,
  response: Response,
  _next: NextFunction,
): void => {
  const requestId = ambilRequestId(request);

  // Body JSON rusak dari express.json()
  if (err instanceof SyntaxError && "body" in err) {
    response.status(400).json({
      success: false,
      code: "VALIDATION_ERROR",
      message: "Body JSON tidak valid",
      details: ["Pastikan body berformat JSON yang benar"],
      requestId,
    });
    return;
  }

  if (err instanceof AppError) {
    response.status(err.statusCode).json({
      success: false,
      code: err.code,
      message: err.message,
      ...(err.details ? { details: err.details } : {}),
      requestId,
    });
    return;
  }

  // Error tak terduga: jangan bocorkan detail internal ke client.
  const detail = err instanceof Error ? err.message : "nilai bukan Error";
  process.stderr.write(
    `${JSON.stringify({ waktu: new Date().toISOString(), tingkat: "error", pesan: "internal_error", requestId, detail })}\n`,
  );

  response.status(500).json({
    success: false,
    code: "INTERNAL_ERROR",
    message: "Terjadi kesalahan pada server",
    requestId,
  });
};
