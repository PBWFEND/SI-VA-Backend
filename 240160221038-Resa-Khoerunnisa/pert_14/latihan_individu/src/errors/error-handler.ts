
import type {
  Request,
  Response,
  NextFunction
} from "express";

import { AppError } from "./app-error.ts";

export const errorHandler = (
  error: Error,
  _request: Request,
  response: Response,
  _next: NextFunction
) => {
  // Memeriksa apakah error berasal dari aplikasi
  if (error instanceof AppError) {
    return response.status(error.statusCode).json({
      success: false,
      code: error.code,
      message: error.isOperational
        ? error.message
        : "Terjadi kesalahan pada server",
      details: error.isOperational ? error.details : undefined
    });
  }

  // Menangani error yang tidak terduga
  console.error("Unexpected Error:", error);

  return response.status(500).json({
    success: false,
    code: "INTERNAL",
    message: "Terjadi kesalahan pada server"
  });
};
