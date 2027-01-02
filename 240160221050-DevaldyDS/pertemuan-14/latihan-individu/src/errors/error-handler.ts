import type { NextFunction, Request, Response } from "express";
import { AppError } from "./app-error.js";

export const errorHandler = (
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  const requestId = req.requestId ?? "-";

  if (err instanceof SyntaxError && "body" in err) {
    res.status(400).json({
      success: false,
      code: "VALIDATION_ERROR",
      message: "Format JSON pada request body tidak valid",
      requestId,
    });
    return;
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      code: err.code,
      message: err.message,
      ...(err.details ? { details: err.details } : {}),
      requestId,
    });
    return;
  }

  res.status(500).json({
    success: false,
    code: "INTERNAL",
    message: "Terjadi kesalahan pada server",
    requestId,
  });
};
