import type { RequestHandler } from "express";
import { notFoundError } from "../errors/app-error.js";

export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(notFoundError(`Endpoint ${req.method} ${req.originalUrl} tidak ditemukan`));
};
