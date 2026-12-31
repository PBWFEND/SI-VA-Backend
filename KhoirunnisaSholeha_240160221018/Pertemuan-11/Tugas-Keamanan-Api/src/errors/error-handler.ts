import type { ErrorRequestHandler } from "express";
import { Prisma } from "../../generated/prisma/client.ts";
import type { RequestBerId } from "../middleware/security.middleware.ts";
import { HttpError } from "./app-error.ts";

export const errorHandler: ErrorRequestHandler = (error, request, response, next) => {
  if (response.headersSent) {
    next(error);
    return;
  }

  if (error instanceof HttpError) {
    response.status(error.statusCode).json({
      success: false,
      message: error.message,
      ...(error.details !== undefined ? { details: error.details } : {}),
    });
    return;
  }

  const errObj = typeof error === "object" && error !== null ? (error as { type?: unknown; status?: unknown; statusCode?: unknown }) : {};
  if (errObj.type === "entity.parse.failed" || (error instanceof SyntaxError && errObj.status === 400)) {
    response.status(400).json({
      success: false,
      message: "Format JSON tidak valid",
    });
    return;
  }

  if (errObj.type === "entity.too.large" || errObj.status === 413 || errObj.statusCode === 413) {
    response.status(413).json({
      success: false,
      message: "Ukuran body JSON melebihi batas maksimum 100kb",
    });
    return;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      response.status(409).json({
        success: false,
        message: "Data dengan nilai unik tersebut sudah terdaftar",
      });
      return;
    }
    if (error.code === "P2025") {
      response.status(404).json({
        success: false,
        message: "Resource tidak ditemukan",
      });
      return;
    }
    if (error.code === "P2003") {
      response.status(409).json({
        success: false,
        message: "Operasi melanggar relasi data",
      });
      return;
    }
  }

  const id = (request as RequestBerId).requestId ?? "-";
  console.error(`[${id}] Kesalahan aplikasi:`, error instanceof Error ? error.message : "unknown");
  response.status(500).json({
    success: false,
    message: "Terjadi kesalahan pada server",
  });
};
