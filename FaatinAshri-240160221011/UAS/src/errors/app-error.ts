/**
 * AppError merepresentasikan kegagalan yang disengaja (dikenal) dalam aplikasi.
 * Error handler akan membaca statusCode/code/details untuk membentuk respons.
 */

export class AppError extends Error {
  statusCode: number;
  code: string;
  details?: string[];

  constructor(statusCode: number, code: string, message: string, details?: string[]) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export const validationError = (details: string[]): AppError =>
  new AppError(400, "VALIDATION_ERROR", "Data yang dikirim tidak valid", details);

export const notFoundError = (message = "Resource tidak ditemukan"): AppError =>
  new AppError(404, "NOT_FOUND", message);

export const unauthorizedError = (message = "Autentikasi diperlukan"): AppError =>
  new AppError(401, "UNAUTHORIZED", message);

export const forbiddenError = (message = "Anda tidak memiliki akses ke resource ini"): AppError =>
  new AppError(403, "FORBIDDEN", message);

export const conflictError = (message: string): AppError =>
  new AppError(409, "CONFLICT", message);
