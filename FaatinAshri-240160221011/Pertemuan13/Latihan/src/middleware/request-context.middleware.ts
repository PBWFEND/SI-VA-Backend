/**
 * Pertemuan 13 — Penanda request untuk keperluan penelusuran dan test.
 * Tujuan: memberi setiap request pengenal unik yang juga dikirim kembali
 *         pada response, agar test dapat memeriksa korelasi log dan response.
 * Cara menjalankan: dipasang paling awal pada app.ts.
 * Contoh pengujian: setiap response memiliki header `X-Request-Id` non-kosong.
 */

import { randomUUID } from "node:crypto";
import type { Request, RequestHandler } from "express";

/** Request yang sudah menerima pengenal unik dari middleware ini. */
export type RequestBerId = Request & { requestId?: string };

/**
 * Menetapkan pengenal unik pada request dan mengembalikannya sebagai header.
 * Pengenal ini dipakai test untuk memeriksa apakah satu request menghasilkan satu
 * nilai yang konsisten di seluruh respons.
 */
export const beriRequestId: RequestHandler = (request, response, next) => {
  const id = randomUUID();
  (request as RequestBerId).requestId = id;
  response.setHeader("X-Request-Id", id);
  next();
};
