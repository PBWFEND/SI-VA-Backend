import { randomUUID } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { logger } from "../logger/logger.ts";

export function requestContext(req: Request, res: Response, next: NextFunction): void {
  const incoming = req.header("x-request-id");
  const requestId =
    incoming && /^[a-zA-Z0-9._-]{1,100}$/.test(incoming) ? incoming : randomUUID();
  const started = process.hrtime.bigint();

  res.setHeader("X-Request-Id", requestId);
  res.locals["requestId"] = requestId;

  res.on("finish", () => {
    const durationMs = Number((Number(process.hrtime.bigint() - started) / 1e6).toFixed(2));
    logger.info("http.request", {
      requestId,
      method: req.method,
      path: req.originalUrl.split("?")[0],
      statusCode: res.statusCode,
      durationMs,
    });
  });

  next();
}
