export type KodeError =
  | "VALIDATION_ERROR"
  | "NOT_FOUND"
  | "CONFLICT"
  | "INTERNAL";

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: KodeError;
  public readonly details?: unknown;

  constructor(
    statusCode: number,
    code: KodeError,
    message: string,
    details?: unknown,
  ) {
    super(message);

    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export function validationError(
  message: string,
  details?: unknown,
): AppError {
  return new AppError(400, "VALIDATION_ERROR", message, details);
}

export function notFoundError(message: string): AppError {
  return new AppError(404, "NOT_FOUND", message);
}

export function conflictError(message: string): AppError {
  return new AppError(409, "CONFLICT", message);
}