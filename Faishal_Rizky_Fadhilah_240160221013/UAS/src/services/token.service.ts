import { createHmac, timingSafeEqual } from "node:crypto";
import { AppError } from "../errors/app-error.ts";

export type UserRole = "user" | "staf" | "admin";

export interface JwtPayload {
  sub: string;
  email: string;
  nim: string;
  role: UserRole;
  iat: number;
  exp: number;
}

const VALID_ROLES = new Set<string>(["user", "staf", "admin"]);

const getSecret = (): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.trim().length < 16) {
    throw new Error("JWT_SECRET wajib diset melalui environment (minimal 16 karakter)");
  }
  return secret;
};

const getTtlSeconds = (): number => {
  const raw = Number(process.env.JWT_EXPIRES_IN ?? 900);
  return Number.isInteger(raw) && raw > 0 ? raw : 900;
};

const sign = (data: string, secret: string): string =>
  createHmac("sha256", secret).update(data).digest("base64url");

export const signAccessToken = (
  payload: Omit<JwtPayload, "iat" | "exp">,
  overrideTtl?: number
): string => {
  const secret = getSecret();
  const now = Math.floor(Date.now() / 1000);
  const ttl = overrideTtl ?? getTtlSeconds();
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const body = Buffer.from(JSON.stringify({ ...payload, iat: now, exp: now + ttl })).toString("base64url");
  const signature = sign(`${header}.${body}`, secret);
  return `${header}.${body}.${signature}`;
};

export const verifyAccessToken = (token: string): JwtPayload => {
  const secret = getSecret();
  const parts = token.split(".");
  if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) {
    throw new AppError(401, "UNAUTHORIZED", "Format token tidak valid");
  }

  const [headerB64, payloadB64, sigB64] = parts;
  const expected = sign(`${headerB64}.${payloadB64}`, secret);
  const actualBuf = Buffer.from(sigB64, "utf8");
  const expectedBuf = Buffer.from(expected, "utf8");

  if (actualBuf.length !== expectedBuf.length || !timingSafeEqual(actualBuf, expectedBuf)) {
    throw new AppError(401, "UNAUTHORIZED", "Signature token tidak valid");
  }

  let header: { alg?: string };
  let payload: Partial<JwtPayload>;
  try {
    header = JSON.parse(Buffer.from(headerB64, "base64url").toString("utf8"));
    payload = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8"));
  } catch {
    throw new AppError(401, "UNAUTHORIZED", "Token tidak dapat dibaca");
  }

  if (header.alg !== "HS256") {
    throw new AppError(401, "UNAUTHORIZED", "Algoritma token tidak didukung");
  }

  const now = Math.floor(Date.now() / 1000);
  if (typeof payload.exp !== "number" || now >= payload.exp) {
    throw new AppError(401, "UNAUTHORIZED", "Token telah kedaluwarsa");
  }

  if (
    typeof payload.sub !== "string" ||
    typeof payload.email !== "string" ||
    typeof payload.nim !== "string" ||
    typeof payload.role !== "string" ||
    !VALID_ROLES.has(payload.role)
  ) {
    throw new AppError(401, "UNAUTHORIZED", "Klaim token tidak valid");
  }

  return payload as JwtPayload;
};
