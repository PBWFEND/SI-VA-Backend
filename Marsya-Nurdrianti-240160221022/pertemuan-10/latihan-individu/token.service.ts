import jwt, { type JwtPayload, type SignOptions } from "jsonwebtoken";

export type UserRole = "mahasiswa" | "dosen" | "staf";

export interface AccessTokenClaims {
  sub: number;
  role: UserRole;
  iat?: number;
  exp?: number;
}

const VALID_ROLES: readonly UserRole[] = ["mahasiswa", "dosen", "staf"];
const MIN_SECRET_BYTES = 32;

export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET?.trim() ?? "";

  if (!secret || Buffer.byteLength(secret, "utf8") < MIN_SECRET_BYTES) {
    throw new Error(
      `JWT_SECRET wajib diatur di environment dengan panjang minimal ${MIN_SECRET_BYTES} byte`
    );
  }

  return secret;
}

export function getJwtExpiresIn(): SignOptions["expiresIn"] {
  const configured = process.env.JWT_EXPIRES_IN?.trim();
  if (!configured) {
    return "15m";
  }

  return configured as SignOptions["expiresIn"];
}

export function signAccessToken(
  userId: number,
  role: UserRole,
  expiresInOverride?: SignOptions["expiresIn"]
): string {
  const secret = getJwtSecret();
  const expiresIn = expiresInOverride ?? getJwtExpiresIn();

  return jwt.sign({ sub: userId, role }, secret, {
    algorithm: "HS256",
    expiresIn,
  });
}

function isValidRole(value: unknown): value is UserRole {
  return (
    typeof value === "string" &&
    (VALID_ROLES as readonly string[]).includes(value)
  );
}

export function verifyAccessToken(token: string): AccessTokenClaims | null {
  try {
    const secret = getJwtSecret();
    // jsonwebtoken otomatis memverifikasi signature dan klaim exp.
    const decoded = jwt.verify(token, secret, {
      algorithms: ["HS256"],
    });

    if (typeof decoded !== "object" || decoded === null) {
      return null;
    }

    const payload = decoded as JwtPayload & { sub?: unknown; role?: unknown };
    if (
      typeof payload.sub !== "number" ||
      !Number.isInteger(payload.sub) ||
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
