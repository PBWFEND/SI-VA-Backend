
import type { RequestHandler } from "express";
import { notFoundError } from "../errors/app-error.ts";

/**
 * Error diteruskan melalui next(), bukan ditulis langsung ke response.
 * Pola ini membuat seluruh kegagalan memakai satu bentuk yang terdokumentasi.
 */
export const tanganiTidakDitemukan: RequestHandler = (request, _response, next) => {
  next(notFoundError(`Endpoint ${request.method} ${request.originalUrl} tidak ditemukan`));
};
