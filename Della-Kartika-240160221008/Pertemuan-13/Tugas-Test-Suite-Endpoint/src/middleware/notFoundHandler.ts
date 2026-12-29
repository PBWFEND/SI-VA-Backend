import type { NextFunction, Request, Response } from "express";
import { AppError } from "../errors/AppError.ts";

/**
 * Middleware 404 yang meneruskan endpoint tidak dikenal ke centralized error handler.
 */
export function notFoundHandler(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  next(
    AppError.notFound(
      `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan`
    )
  );
}
