/**
 * Middleware konteks request: X-Request-Id dan log akses beserta durasi (Pertemuan 12).
 */

import { randomUUID } from "node:crypto";
import { performance } from "node:perf_hooks";
import type { Request, RequestHandler } from "express";
import { logger } from "../logger/logger.ts";

export type RequestBerId = Request & { requestId?: string };

export const beriRequestId: RequestHandler = (req, res, next) => {
  const incoming = req.headers["x-request-id"];
  const id = typeof incoming === "string" && incoming.trim() !== "" ? incoming.trim() : randomUUID();
  (req as RequestBerId).requestId = id;
  res.setHeader("X-Request-Id", id);
  next();
};

export const catatAkses: RequestHandler = (req, res, next) => {
  const mulai = performance.now();

  res.on("finish", () => {
    logger.info("request selesai", {
      requestId: (req as RequestBerId).requestId ?? "-",
      method: req.method,
      path: req.originalUrl,
      status: res.statusCode,
      durasiMs: Math.round((performance.now() - mulai) * 100) / 100,
    });
  });

  next();
};
