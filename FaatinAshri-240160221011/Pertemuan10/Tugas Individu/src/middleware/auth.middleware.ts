
import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export interface AuthRequest extends Request {
  user?: {
    id: number;
    role: string;
  };
}

export function authenticate(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Token autentikasi diperlukan",
    });
  }

  const token = authHeader.slice(7).trim();

if (!token) {
  return res.status(401).json({
    success: false,
    message: "Token autentikasi diperlukan",
  });
}
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    return res.status(500).json({
      success: false,
      message: "Konfigurasi autentikasi server belum tersedia",
    });
  }

  try {
    const payload = jwt.verify(token, secret);

    if (
      typeof payload === "string" ||
      typeof payload.sub !== "string" ||
      !payload.role ||
      !["mahasiswa", "staf", "admin"].includes(String(payload.role))
    ) {
      return res.status(401).json({
        success: false,
        message: "Token tidak valid",
      });
    }

    req.user = {
      id: Number(payload.sub),
      role: String(payload.role),
    };

    if (!Number.isInteger(req.user.id) || req.user.id <= 0) {
      return res.status(401).json({
        success: false,
        message: "Token tidak valid",
      });
    }

    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: "Token tidak valid atau sudah kedaluwarsa",
    });
  }
}
