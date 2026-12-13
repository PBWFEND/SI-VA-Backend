import type { RequestHandler } from "express";
import { notFoundError } from "../errors/app-error.ts";

/**
 * Meneruskan error ke next() agar response ditulis oleh error handler. Dengan
 * pola ini, 404 memiliki bentuk yang sama dengan kegagalan lain dan tercatat
 * pada log dengan requestId yang sama.
 */
export const tanganiTidakDitemukan: RequestHandler = (request, _response, next) => {
  next(notFoundError(`Endpoint ${request.method} ${request.originalUrl} tidak ditemukan`));
};
