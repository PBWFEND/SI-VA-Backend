import { randomUUID } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import {
  logger as defaultLogger,
  requestContextStorage,
  type StructuredLogger,
} from "../logger/logger.ts";

/**
 * Membuat middleware untuk menghasilkan Request ID (UUID),
 * menyematkan header X-Request-Id, serta mencatat method, URL, status, dan durasi request.
 */
export function createRequestLogger(log: StructuredLogger = defaultLogger) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const requestId = randomUUID();
    const startNs = process.hrtime.bigint();

    req.requestId = requestId;
    res.setHeader("X-Request-Id", requestId);

    requestContextStorage.run({ requestId }, () => {
      log.debug("Request masuk diterima", {
        requestId,
        context: {
          method: req.method,
          url: req.originalUrl,
        },
      });

      res.on("finish", () => {
        const elapsedMs = Number(process.hrtime.bigint() - startNs) / 1_000_000;
        const durationMs = Number(elapsedMs.toFixed(2));
        const statusCode = res.statusCode;

        const context = {
          method: req.method,
          url: req.originalUrl,
          statusCode,
          durationMs,
        };

        if (statusCode >= 500) {
          log.error("Request selesai dengan kesalahan server", {
            requestId,
            context,
          });
        } else if (statusCode >= 400) {
          log.warn("Request selesai dengan kesalahan client", {
            requestId,
            context,
          });
        } else {
          log.info("Request selesai diproses", {
            requestId,
            context,
          });
        }
      });

      next();
    });
  };
}

export const requestLogger = createRequestLogger();
