/**
 * Pertemuan 10 — Token Service (JWT HS256 menggunakan node:crypto).
 * Membaca JWT_SECRET dan JWT_EXPIRES_IN dari environment (tanpa secret hardcoded).
 */

import { createHmac, timingSafeEqual } from "node:crypto";

export type UserRole = "user" | "admin" | "staf";

export interface JwtPayload {
  sub: string;
  email: string;
  nim: string;
  role: UserRole;
  iat: number;
  exp: number;
}

export class TokenError extends Error {
  readonly statusCode: number;
  readonly code: string;

  constructor(message: string, code = "UNAUTHORIZED", statusCode = 401) {
    super(message);
    this.name = "TokenError";
    this.code = code;
    this.statusCode = statusCode;
  }
}

const getJwtSecret = (): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.trim().length < 16) {
    throw new Error("JWT_SECRET wajib diset melalui environment (minimal 16 karakter)");
  }
  return secret;
};

const getExpiresInSeconds = (): number => {
  const raw = Number(process.env.JWT_EXPIRES_IN ?? 900);
  if (!Number.isInteger(raw) || raw <= 0) {
    return 900;
  }
  return raw;
};

const base64UrlEncode = (input: string | Buffer): string =>
  Buffer.from(input).toString("base64url");

const signHmac = (data: string, secret: string): string =>
  createHmac("sha256", secret).update(data).digest("base64url");

export const buatAccessToken = (
  payload: Omit<JwtPayload, "iat" | "exp">,
  expiresInOverride?: number
): string => {
  const secret = getJwtSecret();
  const now = Math.floor(Date.now() / 1000);
  const ttl = expiresInOverride ?? getExpiresInSeconds();
  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = base64UrlEncode(JSON.stringify({ ...payload, iat: now, exp: now + ttl }));
  const signature = signHmac(`${header}.${body}`, secret);
  return `${header}.${body}.${signature}`;
};

export const verifikasiAccessToken = (token: string): JwtPayload => {
  const secret = getJwtSecret();
  const parts = token.split(".");
  if (parts.length !== 3) {
    throw new TokenError("Format token tidak valid");
  }

  const [headerB64, payloadB64, signatureB64] = parts;
  if (!headerB64 || !payloadB64 || !signatureB64) {
    throw new TokenError("Format token tidak lengkap");
  }

  const expectedSig = signHmac(`${headerB64}.${payloadB64}`, secret);
  const actualBuf = Buffer.from(signatureB64, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (actualBuf.length !== expectedBuf.length || !timingSafeEqual(actualBuf, expectedBuf)) {
    throw new TokenError("Signature token tidak valid");
  }

  let parsedHeader: { alg?: string; typ?: string };
  let parsedPayload: Partial<JwtPayload>;
  try {
    parsedHeader = JSON.parse(Buffer.from(headerB64, "base64url").toString("utf8"));
    parsedPayload = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8"));
  } catch {
    throw new TokenError("Payload token tidak dapat dibaca");
  }

  if (parsedHeader.alg !== "HS256") {
    throw new TokenError("Algoritma token tidak didukung");
  }

  const now = Math.floor(Date.now() / 1000);
  if (typeof parsedPayload.exp !== "number" || now >= parsedPayload.exp) {
    throw new TokenError("Token telah kedaluwarsa", "TOKEN_EXPIRED", 401);
  }

  if (
    typeof parsedPayload.sub !== "string" ||
    typeof parsedPayload.email !== "string" ||
    typeof parsedPayload.nim !== "string" ||
    (parsedPayload.role !== "user" && parsedPayload.role !== "admin" && parsedPayload.role !== "staf")
  ) {
    throw new TokenError("Klaim token tidak valid");
  }

  return parsedPayload as JwtPayload;
};
