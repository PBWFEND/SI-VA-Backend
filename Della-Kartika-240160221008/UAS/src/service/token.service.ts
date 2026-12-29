import jwt from "jsonwebtoken";
import { ambilKonfigurasi } from "../config/env.ts";
import { AppError } from "../errors/AppError.ts";
import type { AuthenticatedUser } from "../types/express.d.ts";

export type UserTokenPayload = AuthenticatedUser;

export function generateAccessToken(payload: UserTokenPayload): {
  token: string;
  tokenType: "Bearer";
  expiresIn: string;
} {
  const { JWT_SECRET, JWT_EXPIRES_IN } = ambilKonfigurasi();

  const token = jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"],
  });

  return {
    token,
    tokenType: "Bearer",
    expiresIn: JWT_EXPIRES_IN,
  };
}

export function verifyAccessToken(token: string): UserTokenPayload {
  if (!token || typeof token !== "string" || token.trim() === "") {
    throw AppError.unauthorized("Token autentikasi tidak ditemukan", {
      reason: "TOKEN_MISSING",
    });
  }

  const { JWT_SECRET } = ambilKonfigurasi();

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (typeof decoded !== "object" || decoded === null) {
      throw AppError.unauthorized("Payload token tidak valid", {
        reason: "TOKEN_PAYLOAD_INVALID",
      });
    }

    const payload = decoded as Record<string, unknown>;
    if (!payload.sub || !payload.nim || !payload.role) {
      throw AppError.unauthorized("Struktur klaim token tidak lengkap", {
        reason: "TOKEN_CLAIMS_INCOMPLETE",
      });
    }

    return {
      sub: Number(payload.sub),
      nim: String(payload.nim),
      nama: String(payload.nama ?? ""),
      email: String(payload.email ?? ""),
      role: String(payload.role).toUpperCase(),
    };
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    if (error instanceof Error && error.name === "TokenExpiredError") {
      throw AppError.unauthorized(
        "Token autentikasi telah kedaluwarsa. Silakan login kembali.",
        { reason: "TOKEN_EXPIRED" }
      );
    }
    if (error instanceof Error && error.name === "JsonWebTokenError") {
      throw AppError.unauthorized(
        "Tanda tangan token tidak valid atau token rusak",
        { reason: "TOKEN_INVALID" }
      );
    }
    throw AppError.unauthorized("Gagal memverifikasi token", {
      reason: "TOKEN_VERIFICATION_FAILED",
    });
  }
}

export const tokenService = {
  generateAccessToken,
  verifyAccessToken,
};
