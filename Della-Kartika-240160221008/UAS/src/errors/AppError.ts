export type ErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "NOT_FOUND"
  | "CONFLICT"
  | "FORBIDDEN"
  | "BAD_REQUEST"
  | "INTERNAL_SERVER_ERROR";

export interface AppErrorOptions {
  statusCode: number;
  code: ErrorCode;
  message: string;
  details?: unknown;
  isOperational?: boolean;
}

/**
 * Class error terstruktur untuk menangani kesalahan operasional dan internal aplikasi.
 */
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: ErrorCode;
  public readonly details?: unknown;
  public readonly isOperational: boolean;

  constructor(options: AppErrorOptions) {
    super(options.message);
    this.name = "AppError";
    this.statusCode = options.statusCode;
    this.code = options.code;
    this.details = options.details;
    this.isOperational = options.isOperational ?? true;

    Object.setPrototypeOf(this, new.target.prototype);
    Error.captureStackTrace?.(this, this.constructor);
  }

  static validationError(
    message = "Input tidak valid",
    details?: unknown
  ): AppError {
    return new AppError({
      statusCode: 400,
      code: "VALIDATION_ERROR",
      message,
      details,
      isOperational: true,
    });
  }

  static badRequest(
    message = "Permintaan tidak valid",
    details?: unknown
  ): AppError {
    return new AppError({
      statusCode: 400,
      code: "BAD_REQUEST",
      message,
      details,
      isOperational: true,
    });
  }

  static unauthorized(
    message = "Autentikasi diperlukan untuk mengakses resource ini",
    details?: unknown
  ): AppError {
    return new AppError({
      statusCode: 401,
      code: "UNAUTHORIZED",
      message,
      details,
      isOperational: true,
    });
  }

  static forbidden(
    message = "Anda tidak memiliki izin untuk mengakses resource ini",
    details?: unknown
  ): AppError {
    return new AppError({
      statusCode: 403,
      code: "FORBIDDEN",
      message,
      details,
      isOperational: true,
    });
  }

  static notFound(
    message = "Data tidak ditemukan",
    details?: unknown
  ): AppError {
    return new AppError({
      statusCode: 404,
      code: "NOT_FOUND",
      message,
      details,
      isOperational: true,
    });
  }

  static conflict(
    message = "Data sudah ada atau terjadi konflik",
    details?: unknown
  ): AppError {
    return new AppError({
      statusCode: 409,
      code: "CONFLICT",
      message,
      details,
      isOperational: true,
    });
  }

  static internal(
    message = "Terjadi kesalahan pada server",
    details?: unknown,
    isOperational = false
  ): AppError {
    return new AppError({
      statusCode: 500,
      code: "INTERNAL_SERVER_ERROR",
      message,
      details,
      isOperational,
    });
  }
}
