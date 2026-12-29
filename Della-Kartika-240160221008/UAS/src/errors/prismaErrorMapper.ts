import { Prisma } from "../../generated/client.ts";
import { AppError } from "./AppError.ts";

interface PrismaLikeError {
  name?: string;
  code?: string;
  meta?: Record<string, unknown>;
}

function isPrismaLikeError(error: unknown): error is PrismaLikeError {
  if (typeof error !== "object" || error === null) {
    return false;
  }

  const candidate = error as PrismaLikeError;
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    return true;
  }

  return (
    typeof candidate.code === "string" &&
    candidate.code.startsWith("P") &&
    (candidate.name?.includes("Prisma") ?? false)
  );
}

/**
 * Memetakan error Prisma ke AppError agar detail internal database tidak bocor ke client.
 */
export function mapPrismaError(error: unknown): AppError | null {
  if (error instanceof AppError) {
    return null;
  }

  if (isPrismaLikeError(error)) {
    const target = error.meta?.target;

    switch (error.code) {
      case "P2002":
        return AppError.conflict(
          "Data sudah terdaftar dan melanggar aturan keunikan (unique constraint)",
          target ? { field: target } : undefined
        );
      case "P2025":
        return AppError.notFound("Data absensi tidak ditemukan");
      case "P2003":
        return AppError.validationError(
          "Anggota tidak ditemukan atau relasi data tidak valid"
        );
      default:
        return AppError.internal(
          "Terjadi kesalahan pada operasi database",
          undefined,
          false
        );
    }
  }

  if (error instanceof Prisma.PrismaClientValidationError) {
    return AppError.validationError(
      "Format data atau parameter query database tidak valid"
    );
  }

  if (
    error instanceof Prisma.PrismaClientInitializationError ||
    error instanceof Prisma.PrismaClientRustPanicError ||
    error instanceof Prisma.PrismaClientUnknownRequestError
  ) {
    return AppError.internal(
      "Terjadi kesalahan koneksi atau internal database",
      undefined,
      false
    );
  }

  return null;
}
