/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
 * Kelas : SI-VA
 */

import type { Request, Response } from "express";
import * as ruangService from "../service/ruang.service.ts";

export const daftar = async (_req: Request, res: Response) => {
  const data = await ruangService.ambilSemuaRuang();
  res.json({ success: true, data });
};

export const detail = async (req: Request, res: Response) => {
  const data = await ruangService.ambilRuangById(Number(req.params.id));
  if (!data) return res.status(404).json({ success: false, message: "Ruang tidak ditemukan" });
  return res.json({ success: true, data });
};

export const tambah = async (req: Request, res: Response) => {
  const data = await ruangService.buatRuang(req.body);
  res.status(201).json({ success: true, data });
};

export const perbarui = async (req: Request, res: Response) => {
  const data = await ruangService.ubahRuang(Number(req.params.id), req.body);
  res.json({ success: true, data });
};

export const hapus = async (req: Request, res: Response) => {
  await ruangService.hapusRuang(Number(req.params.id));
  res.status(204).end();
};
