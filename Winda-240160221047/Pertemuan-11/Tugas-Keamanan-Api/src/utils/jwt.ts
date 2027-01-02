import "dotenv/config";
import jwt from "jsonwebtoken";

const secret = process.env.JWT_SECRET;

if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
  throw new Error("JWT_SECRET harus tersedia dan minimal 32 karakter");
}

export interface PayloadToken {
  sub: number;
  role: string;
}

export const buatToken = (payload: PayloadToken): string => {
  return jwt.sign(payload, secret, {
    algorithm: "HS256",
    expiresIn: "15m",
  });
};

export const verifikasiToken = (token: string): PayloadToken => {
  const hasil = jwt.verify(token, secret, {
    algorithms: ["HS256"],
  });

  if (
    typeof hasil === "string" ||
    typeof hasil.sub !== "number" ||
    typeof hasil.role !== "string"
  ) {
    throw new Error("Token tidak valid");
  }

  return {
    sub: hasil.sub,
    role: hasil.role,
  };
};
