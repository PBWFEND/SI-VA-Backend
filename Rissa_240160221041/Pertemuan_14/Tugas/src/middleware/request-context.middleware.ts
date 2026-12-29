/**
 * Pertemuan 14 — Penanda request.
 * Tujuan: memberi setiap request pengenal unik yang dikirim kembali sebagai header
 *         `X-Request-Id`, lalu dicantumkan pada dokumentasi response.
 * Cara menjalankan: dipasang paling awal pada app.ts.
 * Contoh pengujian: header dan body memiliki nilai `requestId` yang sama.
 */

import { randomUUID } from "node:crypto";
import type { Request, RequestHandler } from "express";

/** Request yang sudah menerima pengenal unik dari middleware ini. */
export type RequestBerId = Request & { requestId?: string };

/** 
 * Pengenal dibentuk sekali per request agar korelasi antara log dan response
 * tidak terputus pada jalur sukses maupun jalur gagal.
 */
export const beriRequestId: RequestHandler = (request, response, next) => {
  const id = randomUUID();
  (request as RequestBerId).requestId = id;
  response.setHeader("X-Request-Id", id); 
  next();
}; 