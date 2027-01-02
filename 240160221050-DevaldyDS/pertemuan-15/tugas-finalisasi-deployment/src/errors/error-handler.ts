import type { NextFunction, Request, Response } from "express";
import { AppError } from "./app-error.js";

export const errorHandler = (
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  const requestId = req.requestId ?? "-";

  let statusCode = 500;
  let code = "INTERNAL";
  let message = "Terjadi kesalahan pada server";

  if (err instanceof SyntaxError && "body" in err) {
    statusCode = 400;
    code = "VALIDATION_ERROR";
    message = "Format JSON pada request body tidak valid";
  } else if (err instanceof AppError) {
    statusCode = err.statusCode;
    code = err.code;
    message = err.message;
  }

  process.stderr.write(
    `${JSON.stringify({
      waktu: new Date().toISOString(),
      tingkat: statusCode >= 500 ? "error" : "warn",
      pesan: message,
      requestId,
      statusCode,
      code,
    })}\n`,
  );

  res.status(statusCode).json({
    success: false,
    code,
    message,
    requestId,
  });
};
