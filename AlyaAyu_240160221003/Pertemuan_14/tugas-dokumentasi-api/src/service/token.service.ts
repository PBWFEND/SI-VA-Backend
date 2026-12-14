import jwt from "jsonwebtoken";
import { konfigurasi } from "../config/env.ts";

export type KlaimToken = {
  sub: number;
  role: string;
};

export const buatToken = (klaim: KlaimToken): string => {
  const expiresIn = konfigurasi.jwtExpiresIn as jwt.SignOptions["expiresIn"];
  return jwt.sign({ sub: klaim.sub, role: klaim.role }, konfigurasi.jwtSecret, { expiresIn });
};

export const verifikasiToken = (token: string): KlaimToken | null => {
  try {
    const hasil = jwt.verify(token, konfigurasi.jwtSecret, { algorithms: ["HS256"] });
    if (typeof hasil === "string") {
      return null;
    }
    const sub = typeof hasil.sub === "number" ? hasil.sub : undefined;
    const role = typeof hasil.role === "string" ? hasil.role : undefined;
    if (sub === undefined || role === undefined) {
      return null;
    }
    return { sub, role };
  } catch {
    return null;
  }
};
