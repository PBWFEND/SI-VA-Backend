import type { ErrorRequestHandler } from "express";
import { AppError } from "./app-error.js";

export const errorHandler: ErrorRequestHandler = (
  error,
  request,
  response,
  next,
) => {
  if (response.headersSent) {
    next(error);
    return;
  }

  const requestId = request.requestId ?? "-";

  if (error instanceof AppError) {
    response.status(error.statusCode).json({
      success: false,
      code: error.code,
      message: error.message,
      ...(error.details !== undefined ? { details: error.details } : {}),
      requestId,
    });
    return;
  }

  if (typeof error === "object" && error !== null) {
    const err = error as { status?: number; type?: string };
    if (
      err.type === "entity.parse.failed" ||
      (error instanceof SyntaxError && err.status === 400)
    ) {
      response.status(400).json({
        success: false,
        code: "VALIDATION_ERROR",
        message: "Body JSON tidak valid",
        requestId,
      });
      return;
    }
  }

  response.status(500).json({
    success: false,
    code: "INTERNAL",
    message: "Terjadi kesalahan pada server",
    requestId,
  });
};
