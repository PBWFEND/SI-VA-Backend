/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

import type { Request, Response } from "express";
import * as alatService from "../service/alat.service.ts";

export const daftar = async (_req: Request, res: Response) => {
  res.json({ success: true, data: await alatService.ambilSemuaAlat() });
};

export const detail = async (req: Request, res: Response) => {
  const data = await alatService.ambilAlatById(Number(req.params.id));
  if (!data) return res.status(404).json({ success: false, message: "Alat tidak ditemukan" });
  return res.json({ success: true, data });
};

export const tambah = async (req: Request, res: Response) => {
  const { kode, nama, lokasi, jumlahTotal, kategori } = req.body;
  const total = Number(jumlahTotal);
  const data = await alatService.buatAlat({ kode, nama, lokasi, jumlahTotal: total, jumlahTersedia: total, kategori });
  res.status(201).json({ success: true, data });
};

export const perbarui = async (req: Request, res: Response) => {
  res.json({ success: true, data: await alatService.ubahAlat(Number(req.params.id), req.body) });
};

export const hapus = async (req: Request, res: Response) => {
  await alatService.hapusAlat(Number(req.params.id));
  res.status(204).end();
};
