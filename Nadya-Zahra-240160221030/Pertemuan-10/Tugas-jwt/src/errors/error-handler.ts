import type { ErrorRequestHandler } from "express";
import { Prisma } from "../../generated/prisma/client.ts";
import { HttpError } from "./app-error.ts";

export const errorHandler: ErrorRequestHandler = (error, _request, response, next) => {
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

  if (
    error instanceof SyntaxError &&
    "status" in error &&
    (error as { status?: number }).status === 400
  ) {
    response.status(400).json({
      success: false,
      message: "Format JSON tidak valid",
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

  console.error("Unhandled Error:", error instanceof Error ? error.message : "unknown");
  response.status(500).json({
    success: false,
    message: "Terjadi kesalahan pada server",
  });
};
