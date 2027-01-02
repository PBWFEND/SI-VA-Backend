/**
 * Middleware konteks request: memberi requestId dan mencatat log akses sederhana.
 */

import { randomUUID } from "node:crypto";
import type { NextFunction, Request, Response } from "express";

export type RequestBerId = Request & { requestId?: string };

export const beriRequestId = (request: Request, response: Response, next: NextFunction): void => {
  const dariHeader = request.header("x-request-id");
  const requestId = dariHeader && dariHeader.trim() !== "" ? dariHeader : randomUUID();
  (request as RequestBerId).requestId = requestId;
  response.setHeader("X-Request-Id", requestId);
  next();
};

export const catatAkses = (request: Request, response: Response, next: NextFunction): void => {
  const mulai = Date.now();
  response.on("finish", () => {
    // Jangan log saat test agar output bersih.
    if (process.env.NODE_ENV === "test") return;
    const baris = {
      waktu: new Date().toISOString(),
      tingkat: "info",
      pesan: "akses",
      method: request.method,
      path: request.originalUrl,
      status: response.statusCode,
      durasiMs: Date.now() - mulai,
      requestId: (request as RequestBerId).requestId ?? "-",
    };
    process.stdout.write(`${JSON.stringify(baris)}\n`);
  });
  next();
};
