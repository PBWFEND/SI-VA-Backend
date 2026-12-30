import type { Request, Response, NextFunction } from "express";
import { validateLogin, validateRegister } from "../validation/schemas.ts";
import { authenticate, register as registerUser } from "../services/auth.service.ts";
import { signAccessToken } from "../services/token.service.ts";
import { unauthorizedError, validationError } from "../errors/app-error.ts";

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = validateRegister(req.body);
    if (parsed.details.length > 0 || !parsed.data) {
      next(validationError("Validasi registrasi gagal", parsed.details));
      return;
    }

    const user = await registerUser(parsed.data);
    res.status(201).json({
      success: true,
      message: "Akun berhasil dibuat",
      data: user,
    });
  } catch (err) {
    next(err);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = validateLogin(req.body);
    if (parsed.details.length > 0 || !parsed.data) {
      next(validationError("Validasi login gagal", parsed.details));
      return;
    }

    const user = await authenticate(parsed.data.email, parsed.data.password);
    if (!user) {
      next(unauthorizedError("Email atau password tidak sesuai"));
      return;
    }

    const accessToken = signAccessToken({
      sub: String(user.id),
      email: user.email,
      nim: user.nim,
      role: user.role,
    });

    res.status(200).json({
      success: true,
      message: "Login berhasil",
      data: {
        accessToken,
        tokenType: "Bearer",
        user,
      },
    });
  } catch (err) {
    next(err);
  }
};
