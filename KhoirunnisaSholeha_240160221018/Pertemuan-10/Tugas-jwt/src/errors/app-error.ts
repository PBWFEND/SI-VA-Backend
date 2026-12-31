export class HttpError extends Error {
  readonly statusCode: number;
  readonly details?: unknown;

  constructor(message: string, statusCode: number, details?: unknown) {
    super(message);
    this.name = "HttpError";
    this.statusCode = statusCode;
    this.details = details;
  }
}

export const validationError = (details?: unknown, message = "Data tidak valid"): HttpError =>
  new HttpError(message, 400, details);

export const unauthorizedError = (message = "Autentikasi diperlukan"): HttpError =>
  new HttpError(message, 401);

export const forbiddenError = (
  message = "Anda tidak memiliki izin untuk mengakses resource ini",
): HttpError => new HttpError(message, 403);

export const notFoundError = (message = "Resource tidak ditemukan"): HttpError =>
  new HttpError(message, 404);

export const conflictError = (message = "Data sudah terdaftar"): HttpError =>
  new HttpError(message, 409);
