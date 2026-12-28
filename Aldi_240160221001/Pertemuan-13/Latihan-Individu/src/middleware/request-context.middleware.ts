import { randomUUID } from "node:crypto";
import type { Request, RequestHandler } from "express";

export type RequestBerId = Request & { requestId?: string };

export const beriRequestId: RequestHandler = (req, res, next) => {
  const id = randomUUID();
  (req as RequestBerId).requestId = id;
  res.setHeader("X-Request-Id", id);
  next();
};
