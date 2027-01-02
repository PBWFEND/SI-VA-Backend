import type { Request, Response, NextFunction } from "express";
import { randomUUID } from "node:crypto";

export type RequestBerId = Request & {
  requestId?: string;
};

export const requestContext = (
  request: RequestBerId,
  response: Response,
  next: NextFunction,
): void => {
  const requestId = randomUUID();
  request.requestId = requestId;
  response.setHeader("X-Request-Id", requestId);
  next();
};