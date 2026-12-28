import type { RequestHandler } from "express";
import { notFoundError } from "../errors/app-error.ts";

export const notFoundMiddleware: RequestHandler = (req, _res, next) => {
  next(notFoundError(`Endpoint ${req.method} ${req.originalUrl} tidak ditemukan`));
};

export default notFoundMiddleware;
