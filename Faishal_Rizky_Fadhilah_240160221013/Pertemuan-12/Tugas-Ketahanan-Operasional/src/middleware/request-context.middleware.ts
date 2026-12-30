import { randomUUID } from "node:crypto";
import type { Request, Response, NextFunction } from "../../../Pertemuan-8/uts/240160221013-faishal-rizky-fadhilah/node_modules/express/index.js";

export interface ContextRequest extends Request {
  requestId?: string;
}

export const requestContext = (req: ContextRequest, res: Response, next: NextFunction) => {
  const headerId = req.headers["x-request-id"];
  const requestId = typeof headerId === "string" && headerId.trim() ? headerId.trim() : randomUUID();
  req.requestId = requestId;
  res.setHeader("X-Request-Id", requestId);
  next();
};
