import type { ErrorRequestHandler } from "express";
import { Prisma } from "../../prisma/generated/client.ts";
import { AppError, type KodeError } from "./app-error.ts";
import type { RequestBerId } from "../middleware/request-context.middleware.ts";

export const errorHandler: ErrorRequestHandler = (error, request, response, _next) => {
  const requestId = (request as RequestBerId).requestId ?? "-";
  let statusCode = 500;
  let code: KodeError = "INTERNAL";
  let message = "Terjadi kesalahan pada server";
  let details: unknown;

  if (error instanceof AppError) {
    statusCode = error.statusCode; code = error.code; message = error.message; details = error.details;
  } else if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") { statusCode = 409; code = "CONFLICT"; message = "Data duplikat"; }
    if (error.code === "P2025") { statusCode = 404; code = "NOT_FOUND"; message = "Resource tidak ditemukan"; }
    if (error.code === "P2003") { statusCode = 409; code = "CONFLICT"; message = "Data masih berelasi"; }
  } else if (error instanceof Error && (error as Error & { type?: string }).type === "entity.parse.failed") {
    statusCode = 400; code = "VALIDATION_ERROR"; message = "Body JSON tidak valid";
  }

  response.status(statusCode).json({
    success: false, code, message,
    ...(details !== undefined ? { details } : {}),
    requestId,
  });
};
