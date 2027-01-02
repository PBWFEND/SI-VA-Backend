import { randomUUID } from "node:crypto";
import type { RequestHandler } from "express";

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
