/**
 * Middleware 404: route yang tidak dikenal dikonversi menjadi AppError.
 */

import type { Request, Response, NextFunction } from "express";
import { notFoundError } from "../errors/app-error.ts";

export const tanganiTidakDitemukan = (request: Request, _response: Response, next: NextFunction): void => {
  next(notFoundError(`Endpoint ${request.method} ${request.originalUrl} tidak ditemukan`));
};
