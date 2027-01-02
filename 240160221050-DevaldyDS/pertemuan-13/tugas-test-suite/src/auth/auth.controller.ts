import type { RequestHandler } from "express";
import {
  registerUser,
  loginUser,
  generateAccessToken,
} from "./auth.service.js";
import { unauthorizedError } from "../errors/app-error.js";
import { logger } from "../logger/logger.js";

export const register: RequestHandler = async (req, res) => {
  const { email, password } = req.body as { email: string; password: string };

  logger.debug("memproses registrasi pengguna", {
    requestId: req.requestId ?? "-",
    email,
    password,
  });

  const user = await registerUser(email, password);

  res.status(201).json({
    success: true,
    message: "Registrasi berhasil",
    data: user,
    requestId: req.requestId ?? "-",
  });
};

export const login: RequestHandler = async (req, res) => {
  const { email, password } = req.body as { email: string; password: string };

  const user = await loginUser(email, password);
  if (!user) {
    throw unauthorizedError("Email atau password salah");
  }

  const accessToken = generateAccessToken(user);

  res.status(200).json({
    success: true,
    message: "Login berhasil",
    data: { user, accessToken },
    requestId: req.requestId ?? "-",
  });
};
