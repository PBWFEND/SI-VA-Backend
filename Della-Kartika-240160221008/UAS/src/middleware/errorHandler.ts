import type { NextFunction, Request, Response } from "express";
import { ambilKonfigurasi } from "../config/env.ts";
import { AppError } from "../errors/AppError.ts";
import { mapPrismaError } from "../errors/prismaErrorMapper.ts";
import {
  logger as defaultLogger,
  type StructuredLogger,
} from "../logger/logger.ts";

export interface ErrorHandlerOptions {
  isProduction?: boolean;
  logger?: StructuredLogger;
}

function isJsonSyntaxError(error: unknown): boolean {
  return (
    error instanceof SyntaxError &&
    "status" in error &&
    (error as { status?: number }).status === 400 &&
    "body" in error
  );
}

/**
 * Membuat middleware centralized error handler untuk seluruh aplikasi Express.
 */
export function createErrorHandler(options: ErrorHandlerOptions = {}) {
  const resolveIsProduction = (): boolean =>
    options.isProduction ?? ambilKonfigurasi().NODE_ENV === "production";
  const log = options.logger ?? defaultLogger;

  return (
    error: unknown,
    req: Request,
    res: Response,
    _next: NextFunction
  ): void => {
    let normalizedError: AppError;

    if (error instanceof AppError) {
      normalizedError = error;
    } else if (isJsonSyntaxError(error)) {
      normalizedError = AppError.validationError(
        "Format JSON pada request body tidak valid"
      );
    } else {
      const mappedPrisma = mapPrismaError(error);
      if (mappedPrisma) {
        normalizedError = mappedPrisma;
      } else {
        normalizedError = AppError.internal(
          "Terjadi kesalahan pada server",
          undefined,
          false
        );
      }
    }

    const requestId = req.requestId;
    const logMeta = {
      requestId,
      context: {
        method: req.method,
        url: req.originalUrl,
        statusCode: normalizedError.statusCode,
        code: normalizedError.code,
        isOperational: normalizedError.isOperational,
        details: normalizedError.details,
        ...(normalizedError.isOperational ? {} : { rawError: error }),
      },
    };

    if (normalizedError.statusCode >= 500 || !normalizedError.isOperational) {
      log.error(normalizedError.message, logMeta);
    } else {
      log.warn(normalizedError.message, logMeta);
    }

    const responseBody: Record<string, unknown> = {
      success: false,
      message:
        normalizedError.isOperational || !resolveIsProduction()
          ? normalizedError.message
          : "Terjadi kesalahan pada server",
      code: normalizedError.code,
    };

    if (requestId) {
      responseBody.requestId = requestId;
    }

    if (
      normalizedError.isOperational &&
      normalizedError.details !== undefined
    ) {
      responseBody.details = normalizedError.details;
    }

    res.status(normalizedError.statusCode).json(responseBody);
  };
}

export const errorHandler = createErrorHandler();
