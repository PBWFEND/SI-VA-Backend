import type { Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import {
  cariPenggunaDenganEmail,
  daftarPengguna,
} from "../service/auth.service.ts";
import { buatToken } from "../utils/jwt.ts";

export const register = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { nama, email, password } = req.body;

    if (
      typeof nama !== "string" ||
      nama.trim() === "" ||
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      typeof password !== "string" ||
      password.length < 8
    ) {
      return res.status(400).json({
        pesan: "Nama, email, atau password tidak valid. Password minimal 8 karakter.",
      });
    }

    const emailBersih = email.trim().toLowerCase();

    const penggunaLama = await cariPenggunaDenganEmail(emailBersih);

    if (penggunaLama) {
      return res.status(409).json({
        pesan: "Email sudah terdaftar",
      });
    }

    const pengguna = await daftarPengguna({
      nama: nama.trim(),
      email: emailBersih,
      password,
    });

    return res.status(201).json({
      pesan: "Registrasi berhasil",
      data: pengguna,
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      email.trim() === "" ||
      password === ""
    ) {
      return res.status(400).json({
        pesan: "Email dan password wajib diisi",
      });
    }

    const pengguna = await cariPenggunaDenganEmail(
      email.trim().toLowerCase()
    );

    if (!pengguna) {
      return res.status(401).json({
        pesan: "Email atau password salah",
      });
    }

    const passwordCocok = await bcrypt.compare(
      password,
      pengguna.password
    );

    if (!passwordCocok) {
      return res.status(401).json({
        pesan: "Email atau password salah",
      });
    }

    const accessToken = buatToken({
      sub: pengguna.id,
      role: pengguna.role,
    });

    return res.status(200).json({
      pesan: "Login berhasil",
      data: {
        id: pengguna.id,
        nama: pengguna.nama,
        email: pengguna.email,
        role: pengguna.role,
        accessToken,
      },
    });
  } catch (error) {
    next(error);
  }
};
