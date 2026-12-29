export type KodeError =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "INTERNAL";

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: KodeError;
  public readonly details?: unknown;

  constructor(
    message: string,
    statusCode: number,
    code: KodeError,
    details?: unknown,
  ) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export const validationError = (
  messageOrDetails: string | Record<string, string>,
): AppError => {
  if (typeof messageOrDetails === "string") {
    return new AppError(messageOrDetails, 400, "VALIDATION_ERROR");
  }
  return new AppError(
    "Data permintaan tidak valid",
    400,
    "VALIDATION_ERROR",
    messageOrDetails,
  );
};

export const unauthorizedError = (
  message = "Autentikasi diperlukan atau token tidak valid",
): AppError => new AppError(message, 401, "UNAUTHORIZED");

export const forbiddenError = (
  message = "Anda tidak memiliki izin untuk melakukan tindakan ini",
): AppError => new AppError(message, 403, "FORBIDDEN");

export const notFoundError = (
  message = "Resource tidak ditemukan",
): AppError => new AppError(message, 404, "NOT_FOUND");

export const conflictError = (
  message = "Data bertentangan dengan kondisi saat ini",
): AppError => new AppError(message, 409, "CONFLICT");
