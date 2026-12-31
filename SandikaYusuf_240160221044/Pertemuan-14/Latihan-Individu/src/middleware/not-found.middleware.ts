import type { RequestHandler } from "express";
import { notFoundError } from "../errors/app-error.ts";

export const notFoundMiddleware: RequestHandler = (_req, _res, next) => {
  next(notFoundError("Endpoint tidak ditemukan"));
};
