import jwt, { type SignOptions } from "jsonwebtoken";
import { ambilKonfigurasi } from "../config/env.ts";

export type RolePengguna = "admin" | "petugas" | "anggota";

export interface KlaimJwt {
  sub: number;
  role: RolePengguna;
  iat?: number;
  exp?: number;
}

const ROLE_VALID = new Set<string>(["admin", "petugas", "anggota"]);

export const buatAccessToken = (sub: number, role: RolePengguna): string => {
  const { jwtSecret, jwtExpiresIn } = ambilKonfigurasi();

  return jwt.sign({ sub, role }, jwtSecret, {
    algorithm: "HS256",
    expiresIn: jwtExpiresIn as SignOptions["expiresIn"],
  });
};

export const verifikasiAccessToken = (token: string): KlaimJwt | null => {
  try {
    const { jwtSecret } = ambilKonfigurasi();
    const decoded = jwt.verify(token, jwtSecret, {
      algorithms: ["HS256"],
    });

    if (typeof decoded !== "object" || decoded === null) {
      return null;
    }

    const payload = decoded as Record<string, unknown>;
    const sub = typeof payload.sub === "number" ? payload.sub : Number(payload.sub);
    const role = payload.role;

    if (!Number.isInteger(sub) || sub <= 0) {
      return null;
    }
    if (typeof role !== "string" || !ROLE_VALID.has(role)) {
      return null;
    }

    return {
      sub,
      role: role as RolePengguna,
      iat: typeof payload.iat === "number" ? payload.iat : undefined,
      exp: typeof payload.exp === "number" ? payload.exp : undefined,
    };
  } catch {
    return null;
  }
};

export const tokenService = {
  buatAccessToken,
  verifikasiAccessToken,
};

export default tokenService;
