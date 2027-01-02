/**
 * Pertemuan 15 — Middleware untuk endpoint yang tidak ditemukan.
 * Tujuan: meneruskan 404 ke error handler agar bentuknya tetap sama di production.
 * Cara menjalankan: dipasang pada app.ts setelah seluruh route.
 * Contoh pengujian: GET /tidak-ada menghasilkan 404 berkode NOT_FOUND.
 */

import type { RequestHandler } from "express";
import { notFoundError } from "../errors/app-error.ts";

/**
 * Error diteruskan melalui next(), bukan ditulis langsung ke response.
 * Pola ini membuat seluruh kegagalan memakai satu bentuk yang terdokumentasi.
 */
export const tanganiTidakDitemukan: RequestHandler = (request, _response, next) => {
  next(notFoundError(`Endpoint ${request.method} ${request.originalUrl} tidak ditemukan`));
};
