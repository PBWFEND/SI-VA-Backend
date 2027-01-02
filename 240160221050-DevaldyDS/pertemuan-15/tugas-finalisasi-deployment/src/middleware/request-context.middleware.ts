import { randomUUID } from "node:crypto";
import type { NextFunction, Request, Response } from "express";

declare global {
  namespace Express {
    interface Request {
      requestId?: string;
    }
  }
}

export const beriRequestId = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const masuk = req.header("x-request-id")?.trim();
  const requestId = masuk && masuk.length <= 128 ? masuk : randomUUID();
  req.requestId = requestId;
  res.setHeader("X-Request-Id", requestId);
  next();
};
