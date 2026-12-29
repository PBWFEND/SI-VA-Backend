import jwt, { type JwtPayload, type SignOptions } from "jsonwebtoken";
import { getConfig } from "../config/env.ts";
import { VALID_ROLES } from "../validations/auth.validation.ts";

export type UserRole = "ADMIN" | "DOSEN" | "MAHASISWA";

export interface AccessTokenClaims {
  sub: number;
  role: UserRole;
  iat?: number;
  exp?: number;
}

export function isValidRole(value: unknown): value is UserRole {
  return typeof value === "string" && (VALID_ROLES as readonly string[]).includes(value);
}

export function signAccessToken(
  userId: number,
  role: UserRole,
  expiresInOverride?: SignOptions["expiresIn"],
): string {
  const config = getConfig();
  const expiresIn = (expiresInOverride ?? config.jwtExpiresIn) as SignOptions["expiresIn"];

  return jwt.sign({ sub: userId, role }, config.jwtSecret, {
    algorithm: "HS256",
    expiresIn,
  });
}

export function verifyAccessToken(token: string): AccessTokenClaims | null {
  try {
    const config = getConfig();
    const decoded = jwt.verify(token, config.jwtSecret, {
      algorithms: ["HS256"],
    });

    if (typeof decoded !== "object" || decoded === null) {
      return null;
    }

    const payload = decoded as JwtPayload & { sub?: unknown; role?: unknown };
    if (
      typeof payload.sub !== "number" ||
      !Number.isInteger(payload.sub) ||
      payload.sub <= 0 ||
      !isValidRole(payload.role) ||
      typeof payload.exp !== "number"
    ) {
      return null;
    }

    return {
      sub: payload.sub,
      role: payload.role,
      iat: typeof payload.iat === "number" ? payload.iat : undefined,
      exp: payload.exp,
    };
  } catch {
    return null;
  }
}
