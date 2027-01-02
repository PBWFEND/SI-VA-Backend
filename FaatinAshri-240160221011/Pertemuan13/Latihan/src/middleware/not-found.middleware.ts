/**
 * Pertemuan 13 — Middleware untuk endpoint yang tidak ditemukan.
 * Tujuan: meneruskan 404 ke error handler terpusat supaya bentuk response
 *         tetap sama dengan kegagalan lain yang diuji pada test integrasi.
 * Cara menjalankan: dipasang pada app.ts setelah seluruh route.
 * Contoh pengujian: GET /tidak-ada menghasilkan 404 dengan kode NOT_FOUND.
 */

import type { RequestHandler } from "express";
import { notFoundError } from "../errors/app-error.ts";

/**
 * Error diteruskan melalui next(), bukan ditulis langsung ke response.
 * Dengan pola ini, test dapat memakai satu assertion bentuk error untuk
 * seluruh jalur kegagalan.
 */
export const tanganiTidakDitemukan: RequestHandler = (request, _response, next) => {
  next(notFoundError(`Endpoint ${request.method} ${request.originalUrl} tidak ditemukan`));
};
