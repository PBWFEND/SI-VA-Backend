import { Router } from "express";
import * as bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../../client.js";
import { konfigurasi } from "../config/env.js";
import { unauthorizedError, validationError } from "../errors/app-error.js";
import { authLimiter } from "../middleware/security.middleware.js";
import { validasiLogin, validasiRegister } from "./auth.validation.js";

const authRoutes = Router();

authRoutes.post("/register", authLimiter, async (req, res) => {
  const hasil = validasiRegister(req.body);
  if (!hasil.ok) {
    throw validationError(hasil.details, "Validasi input gagal");
  }

  const passwordHash = await bcrypt.hash(hasil.data.password, 10);
  const user = await prisma.user.create({
    data: {
      email: hasil.data.email,
      passwordHash,
      role: "mahasiswa",
    },
    select: {
      id: true,
      email: true,
      role: true,
      createdAt: true,
    },
  });

  res.status(201).json({
    success: true,
    message: "Registrasi berhasil",
    data: user,
    requestId: req.requestId ?? "-",
  });
});

authRoutes.post("/login", authLimiter, async (req, res) => {
  const hasil = validasiLogin(req.body);
  if (!hasil.ok) {
    throw validationError(hasil.details, "Validasi input gagal");
  }

  const user = await prisma.user.findUnique({
    where: { email: hasil.data.email },
  });

  if (!user) {
    throw unauthorizedError("Email atau password salah");
  }

  const cocok = await bcrypt.compare(hasil.data.password, user.passwordHash);
  if (!cocok) {
    throw unauthorizedError("Email atau password salah");
  }

  const accessToken = jwt.sign(
    { email: user.email, role: user.role },
    konfigurasi.jwtSecret,
    {
      algorithm: "HS256",
      subject: String(user.id),
      expiresIn: konfigurasi.jwtExpiresIn as jwt.SignOptions["expiresIn"],
    },
  );

  res.status(200).json({
    success: true,
    message: "Login berhasil",
    data: {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
      accessToken,
    },
    requestId: req.requestId ?? "-",
  });
});

export default authRoutes;
