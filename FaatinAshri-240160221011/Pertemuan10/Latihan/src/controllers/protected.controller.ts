import type { Response } from "express";
import type { AuthRequest } from "../middleware/auth.middleware";
import { prisma } from "../lib/prisma";

export function profilSaya(req: AuthRequest, res: Response) {
  return res.status(200).json({
    message: "Berhasil mengakses profil",
    user: req.user,
  });
}

export async function daftarPengguna(req: AuthRequest, res: Response) {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      nama: true,
      email: true,
      role: true,
    },
  });

  return res.status(200).json({
    message: "Daftar pengguna",
    data: users,
  });
}

export function khususStaf(req: AuthRequest, res: Response) {
  return res.status(200).json({
    message: "Akses khusus staf berhasil",
    user: req.user,
  });
}