import type { Request, Response, NextFunction } from "express";
import { notFoundError } from "../errors/app-error.ts";

export const notFoundMiddleware = (
  _request: Request,
  _response: Response,
  next: NextFunction,
): void => {
  next(notFoundError("Endpoint tidak ditemukan"));
};