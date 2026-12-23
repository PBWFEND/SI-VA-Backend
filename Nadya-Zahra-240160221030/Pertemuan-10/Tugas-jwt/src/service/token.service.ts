import jwt, { type SignOptions } from "jsonwebtoken";
import { ambilKonfigurasi } from "../config/env.ts";
import { ROLE_VALID, type RolePengguna } from "../validation/auth.validation.ts";

export interface KlaimToken {
  sub: number;
  role: RolePengguna;
  iat?: number;
  exp?: number;
}

const ALGORITMA_DIHARAPKAN = "HS256" as const;

export const terbitkanAccessToken = (userId: number, role: RolePengguna): string => {
  const { jwtSecret, jwtExpiresIn } = ambilKonfigurasi();
  const options: SignOptions = {
    algorithm: ALGORITMA_DIHARAPKAN,
    expiresIn: jwtExpiresIn as SignOptions["expiresIn"],
  };
  return jwt.sign({ sub: String(userId), role }, jwtSecret, options);
};

export const verifikasiAccessToken = (token: string): KlaimToken | null => {
  const { jwtSecret } = ambilKonfigurasi();
  try {
    // Hardcode expected algorithm so 'none' or mismatched algorithms are always rejected.
    const decoded = jwt.verify(token, jwtSecret, {
      algorithms: [ALGORITMA_DIHARAPKAN],
    });

    if (typeof decoded !== "object" || decoded === null) {
      return null;
    }

    const payload = decoded as { sub?: unknown; role?: unknown; iat?: unknown; exp?: unknown };
    const subNumber = typeof payload.sub === "string" ? Number(payload.sub) : NaN;
    if (!Number.isSafeInteger(subNumber) || subNumber <= 0) {
      return null;
    }

    if (typeof payload.role !== "string" || !(ROLE_VALID as readonly string[]).includes(payload.role)) {
      return null;
    }

    return {
      sub: subNumber,
      role: payload.role as RolePengguna,
      ...(typeof payload.iat === "number" ? { iat: payload.iat } : {}),
      ...(typeof payload.exp === "number" ? { exp: payload.exp } : {}),
    };
  } catch {
    return null;
  }
};
