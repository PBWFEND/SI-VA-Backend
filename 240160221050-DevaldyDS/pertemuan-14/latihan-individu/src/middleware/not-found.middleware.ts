import type { Request, Response } from "express";

export const notFoundHandler = (req: Request, res: Response): void => {
  res.status(404).json({
    success: false,
    code: "NOT_FOUND",
    message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan`,
    requestId: req.requestId ?? "-",
  });
};
