
import type { Request, Response } from "express";
import { Prisma } from "../../prisma/generated/client.ts";
import { loginUser, registerUser } from "../service/auth.service.ts";

export const handlerRegister = async (req: Request, res: Response) => {
  try {
    const { nama, email, password } = req.body;

    if (
      typeof nama !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Nama, email, dan password wajib diisi dengan tipe string",
      });
    }

    if (!nama.trim()) {
      return res.status(400).json({
        success: false,
        message: "Nama tidak boleh kosong",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Format email tidak valid",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password minimal 8 karakter",
      });
    }

    const user = await registerUser({
      nama: nama.trim(),
      email: email.trim().toLowerCase(),
      password,
    });

    return res.status(201).json({
      success: true,
      message: "Registrasi berhasil",
      data: user,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return res.status(409).json({
        success: false,
        message: "Email sudah terdaftar",
      });
    }

    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
    });
  }
};

export const handlerLogin = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({
        success: false,
        message: "Email dan password wajib diisi dengan tipe string",
      });
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Email atau password tidak valid",
      });
    }

    const user = await loginUser(
      email.trim().toLowerCase(),
      password
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Email atau password salah",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Login berhasil",
      data: user,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
    });
  }
};
