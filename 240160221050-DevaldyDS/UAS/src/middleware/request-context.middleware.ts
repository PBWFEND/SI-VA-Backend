import { randomUUID } from "node:crypto";
import type { RequestHandler } from "express";
import { logger } from "../logger/logger.js";

export const beriRequestId: RequestHandler = (req, res, next) => {
  const requestId = randomUUID();
  req.requestId = requestId;
  res.setHeader("X-Request-Id", requestId);
  next();
};

export const catatAkses: RequestHandler = (req, res, next) => {
  const mulai = process.hrtime.bigint();
  res.on("finish", () => {
    const durasiMs = Number(process.hrtime.bigint() - mulai) / 1_000_000;
    const konteks = {
      requestId: req.requestId ?? "-",
      method: req.method,
      path: req.originalUrl.split("?")[0],
      statusCode: res.statusCode,
      durasiMs: Number(durasiMs.toFixed(2)),
    };
    if (res.statusCode >= 500) {
      logger.error("request selesai", konteks);
    } else if (res.statusCode >= 400) {
      logger.warn("request selesai", konteks);
    } else {
      logger.info("request selesai", konteks);
    }
  });
  next();
};
