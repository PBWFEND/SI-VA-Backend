/**
 * Pertemuan 12 — Middleware X-Request-Id dan pencatatan akses request + durasi.
 */

import { randomUUID } from "node:crypto";
import type { Request, RequestHandler } from "express";
import { logger } from "../logger/logger.ts";

export type RequestBerId = Request & { requestId?: string };

/** Memasang UUID korelasi pada setiap request (atau meneruskan X-Request-Id valid dari client). */
export const beriRequestId: RequestHandler = (request, response, next) => {
  const dariHeader = request.header("x-request-id")?.trim();
  const id =
    dariHeader && dariHeader.length > 0 && dariHeader.length <= 64 && !/[\u0000-\u001f\u007f]/.test(dariHeader)
      ? dariHeader
      : randomUUID();

  (request as RequestBerId).requestId = id;
  response.setHeader("X-Request-Id", id);
  next();
};

/** Mencatat waktu respons setiap request setelah selesai dikirim. */
export const catatAkses: RequestHandler = (request, response, next) => {
  const mulaiNs = process.hrtime.bigint();

  response.on("finish", () => {
    const selesaiNs = process.hrtime.bigint();
    const durasiMs = Number(selesaiNs - mulaiNs) / 1_000_000;
    const requestId = (request as RequestBerId).requestId ?? "-";

    logger.info("request selesai", {
      requestId,
      method: request.method,
      path: request.originalUrl,
      statusCode: response.statusCode,
      durasiMs: Number(durasiMs.toFixed(2)),
    });
  });

  next();
};
