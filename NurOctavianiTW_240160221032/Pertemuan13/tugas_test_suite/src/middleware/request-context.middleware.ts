import { randomUUID } from "node:crypto";
import type { Request, RequestHandler } from "express";
import { logger } from "../logger/logger.ts";

export interface RequestDenganKonteks extends Request {
  requestId?: string;
}

export const beriRequestId: RequestHandler = (req, res, next) => {
  const id = randomUUID();
  (req as RequestDenganKonteks).requestId = id;
  res.setHeader("X-Request-Id", id);
  next();
};

export const catatAkses: RequestHandler = (req, res, next) => {
  const mulai = performance.now();

  res.on("finish", () => {
    logger.info("request selesai", {
      requestId: (req as RequestDenganKonteks).requestId ?? "-",
      method: req.method,
      path: req.originalUrl,
      status: res.statusCode,
      durasiMs: Math.round((performance.now() - mulai) * 100) / 100,
    });
  });

  next();
};
