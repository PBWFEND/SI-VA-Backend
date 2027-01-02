import type { ErrorRequestHandler } from "express";
import { Prisma } from "@prisma/client";
import { logger } from "../logger/logger.js";
import { AppError } from "./app-error.js";

const kirimError = (
  res: Parameters<ErrorRequestHandler>[2],
  status: number,
  code: string,
  message: string,
  requestId: string,
  details?: unknown,
) => {
  const body: Record<string, unknown> = {
    success: false,
    code,
    message,
    requestId,
  };
  if (details !== undefined) body.details = details;
  res.status(status).json(body);
};

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }

  const requestId = req.requestId ?? "-";

  if (err instanceof AppError) {
    kirimError(res, err.statusCode, err.code, err.message, requestId, err.details);
    return;
  }

  if (
    typeof err === "object" &&
    err !== null &&
    "type" in err &&
    (err as { type?: unknown }).type === "entity.too.large"
  ) {
    kirimError(
      res,
      413,
      "VALIDATION_ERROR",
      "Ukuran request terlalu besar. Maksimal 10 KB.",
      requestId,
    );
    return;
  }

  if (
    err instanceof SyntaxError &&
    "status" in err &&
    (err as { status?: unknown }).status === 400 &&
    "body" in err
  ) {
    kirimError(res, 400, "VALIDATION_ERROR", "Format JSON tidak valid", requestId);
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      kirimError(
        res,
        409,
        "CONFLICT",
        "Data dengan nilai unik tersebut sudah ada",
        requestId,
      );
      return;
    }
    if (err.code === "P2025") {
      kirimError(res, 404, "NOT_FOUND", "Data tidak ditemukan", requestId);
      return;
    }
  }

  logger.error("kesalahan internal server", {
    requestId,
    method: req.method,
    path: req.path,
    errorName: err instanceof Error ? err.name : "UnknownError",
    message: err instanceof Error ? err.message : String(err),
  });

  kirimError(res, 500, "INTERNAL", "Terjadi kesalahan pada server", requestId);
};
