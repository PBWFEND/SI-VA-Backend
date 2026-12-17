import jwt, { type SignOptions } from "jsonwebtoken";

export type RolePengguna = "admin" | "petugas" | "anggota";

export interface KlaimJwt {
  sub: number;
  role: RolePengguna;
  iat?: number;
  exp?: number;
}

const ROLE_VALID = new Set<string>(["admin", "petugas", "anggota"]);
const MIN_SECRET_BYTES = 32;

const ambilJwtSecret = (): string => {
  const secret = process.env.JWT_SECRET?.trim() ?? "";
  if (Buffer.byteLength(secret, "utf8") < MIN_SECRET_BYTES) {
    throw new Error(
      `JWT_SECRET wajib diatur di environment dengan panjang minimal ${MIN_SECRET_BYTES} byte`
    );
  }
  return secret;
};

const ambilExpiresIn = (): SignOptions["expiresIn"] => {
  const raw = process.env.JWT_EXPIRES_IN?.trim() || "15m";
  return raw as SignOptions["expiresIn"];
};

/**
 * Memastikan konfigurasi JWT tersedia sebelum server menerima request.
 */
export const validasiKonfigurasiJwt = (): void => {
  ambilJwtSecret();
};

/**
 * Menerbitkan access token JWT HS256 dengan klaim sub, role, dan exp.
 */
export const buatAccessToken = (sub: number, role: RolePengguna): string => {
  const secret = ambilJwtSecret();
  const expiresIn = ambilExpiresIn();

  return jwt.sign({ sub, role }, secret, {
    algorithm: "HS256",
    expiresIn,
  });
};

/**
 * Memverifikasi access token JWT (hanya HS256, menolak alg=none dan token kedaluwarsa).
 */
export const verifikasiAccessToken = (token: string): KlaimJwt | null => {
  try {
    const secret = ambilJwtSecret();
    const decoded = jwt.verify(token, secret, {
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
  validasiKonfigurasiJwt,
  buatAccessToken,
  verifikasiAccessToken,
};

export default tokenService;
