import jwt from "jsonwebtoken";

const ambilSecret = (): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET wajib diisi di .env minimal 32 karakter");
  }
  return secret;
};

const JWT_SECRET = ambilSecret();
const JWT_EXPIRES_IN = (process.env.JWT_EXPIRES_IN || "15m") as jwt.SignOptions["expiresIn"];

export interface PayloadToken {
  sub: number;
  role: string;
}

export const buatAccessToken = (payload: PayloadToken): string => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
};

export const verifikasiAccessToken = (token: string): PayloadToken => {
  const decoded = jwt.verify(token, JWT_SECRET) as unknown as PayloadToken;
  return { sub: decoded.sub, role: decoded.role };
};