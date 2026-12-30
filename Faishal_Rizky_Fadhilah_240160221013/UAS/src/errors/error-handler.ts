import type { Response, NextFunction } from "express";
import { AppError } from "./app-error.ts";
import type { RequestWithContext } from "../middleware/request-context.middleware.ts";
import { logger } from "../logger/logger.ts";

export const errorHandler = (
  err: unknown,
  req: RequestWithContext,
  res: Response,
  next: NextFunction
) => {
  if (res.headersSent) {
    next(err);
    return;
  }

  const requestId = req.requestId ?? "unknown";

  if (
    typeof err === "object" &&
    err !== null &&
    "type" in err &&
    (err as { type?: string }).type === "entity.too.large"
  ) {
    res.status(413).json({
      success: false,
      code: "PAYLOAD_TOO_LARGE",
      message: "Ukuran request body melebihi batas maksimum",
      requestId,
    });
    return;
  }

  if (
    err instanceof SyntaxError &&
    typeof err === "object" &&
    err !== null &&
    "body" in err
  ) {
    res.status(400).json({
      success: false,
      code: "VALIDATION_ERROR",
      message: "Format JSON tidak valid",
      requestId,
    });
    return;
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      code: err.code,
      message: err.message,
      ...(err.details && err.details.length > 0 ? { details: err.details } : {}),
      requestId,
    });
    return;
  }

  if (typeof err === "object" && err !== null && "code" in err) {
    const prismaCode = (err as { code?: unknown }).code;
    if (prismaCode === "P2002") {
      res.status(409).json({
        success: false,
        code: "CONFLICT",
        message: "Data unik sudah terdaftar",
        requestId,
      });
      return;
    }
    if (prismaCode === "P2025") {
      res.status(404).json({
        success: false,
        code: "NOT_FOUND",
        message: "Data tidak ditemukan",
        requestId,
      });
      return;
    }
  }

  logger.error("Unhandled server error", {
    requestId,
    error: err instanceof Error ? err.message : "Unknown error",
  });

  res.status(500).json({
    success: false,
    code: "INTERNAL",
    message: "Terjadi kesalahan pada server",
    requestId,
  });
};
