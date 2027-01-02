import { randomUUID } from "node:crypto";
import type { RequestHandler } from "express";
import { logger } from "../logger/logger.js";

declare global {
  namespace Express {
    interface Request {
      requestId?: string;
    }
  }
}

export const beriRequestId: RequestHandler = (request, response, next) => {
  const id = randomUUID();
  request.requestId = id;
  response.setHeader("X-Request-Id", id);
  next();
};

export const catatAkses: RequestHandler = (request, response, next) => {
  const mulai = performance.now();

  response.on("finish", () => {
    logger.info("request selesai", {
      requestId: request.requestId ?? "-",
      method: request.method,
      path: request.originalUrl,
      status: response.statusCode,
      durasiMs: Math.round((performance.now() - mulai) * 100) / 100,
    });
  });

  next();
};
