import type { Response, NextFunction } from "../../../Pertemuan-8/uts/240160221013-faishal-rizky-fadhilah/node_modules/express/index.js";
import type { ContextRequest } from "../middleware/request-context.middleware.ts";
import { AppError } from "./app-error.ts";

export const errorHandler = (
  err: unknown,
  req: ContextRequest,
  res: Response,
  _next: NextFunction
) => {
  const requestId = req.requestId ?? "unknown";

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      code: err.code,
      message: err.message,
      ...(err.details !== undefined ? { details: err.details } : {}),
      requestId,
    });
    return;
  }

  // Pemetaan error database Prisma
  if (typeof err === "object" && err !== null && "code" in err) {
    const prismaCode = (err as { code?: string }).code;
    if (prismaCode === "P2002") {
      res.status(409).json({
        success: false,
        code: "CONFLICT",
        message: "Data sudah terdaftar",
        requestId,
      });
      return;
    }
    if (prismaCode === "P2025") {
      res.status(404).json({
        success: false,
        code: "NOT_FOUND",
        message: "Data tidak ditemukan",
        requestId,
      });
      return;
    }
  }

  res.status(500).json({
    success: false,
    code: "INTERNAL",
    message: "Terjadi kesalahan pada server",
    requestId,
  });
};
