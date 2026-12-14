
import type { Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../../client.ts";

export async function register(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { nama, email, password } = req.body;

    if (
      typeof nama !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !nama.trim() ||
      !email.trim() ||
      password.length < 8
    ) {
      return res.status(400).json({
        success: false,
        message: "Nama, email, dan password minimal 8 karakter wajib diisi",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email sudah terdaftar",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        nama: nama.trim(),
        email: normalizedEmail,
        password: hashedPassword,
        role: "mahasiswa",
      },
      select: {
        id: true,
        nama: true,
        email: true,
        role: true,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Registrasi berhasil",
      data: user,
    });
  } catch (error) {
    next(error);
  }
}

export async function login(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Email dan password wajib diisi",
      });
    }

    const user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        success: false,
        message: "Email atau password salah",
      });
    }

    const secret = process.env.JWT_SECRET;

    if (!secret) {
      return res.status(500).json({
        success: false,
        message: "Konfigurasi autentikasi server belum tersedia",
      });
    }

   const expiresIn = (
  process.env.JWT_EXPIRES_IN || "15m"
) as NonNullable<jwt.SignOptions["expiresIn"]>;

const token = jwt.sign(
  { role: user.role },
  secret,
  {
    subject: String(user.id),
    expiresIn,
  }
);

    return res.status(200).json({
      success: true,
      message: "Login berhasil",
      data: {
        accessToken: token,
        tokenType: "Bearer",
        expiresIn,
        user: {
          id: user.id,
          nama: user.nama,
          email: user.email,
          role: user.role,
        },
      },
    });
  } catch (error) {
    next(error);
  }
}
