import jwt from "jsonwebtoken";
import { konfigurasi } from "../config/env.ts";
import { unauthorizedError } from "../errors/app-error.ts";

export interface UserTokenPayload {
  sub: number;
  nim: string;
  nama: string;
  email: string;
  role: string;
}

export const generateAccessToken = (payload: UserTokenPayload) => {
  const token = jwt.sign(payload, konfigurasi.jwtSecret, {
    expiresIn: konfigurasi.jwtExpiresIn as jwt.SignOptions["expiresIn"],
  });

  return {
    token,
    tokenType: "Bearer",
    expiresIn: konfigurasi.jwtExpiresIn,
  };
};

export const verifyAccessToken = (token: string): UserTokenPayload => {
  if (!token || typeof token !== "string" || token.trim() === "") {
    throw unauthorizedError("Token autentikasi tidak ditemukan");
  }

  try {
    const decoded = jwt.verify(token, konfigurasi.jwtSecret);
    return decoded as unknown as UserTokenPayload;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw unauthorizedError("Token autentikasi telah kedaluwarsa");
    }
    if (error instanceof jwt.JsonWebTokenError) {
      throw unauthorizedError("Token autentikasi tidak valid atau rusak");
    }
    throw unauthorizedError("Gagal memverifikasi token");
  }
};

export const tokenService = {
  generateAccessToken,
  verifyAccessToken,
};

export default tokenService;
