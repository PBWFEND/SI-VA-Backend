/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
 * Kelas : SI-VA
 */

import { prisma } from "../../prisma/client.ts";

export const ambilSemuaRuang = () => prisma.ruang.findMany({ orderBy: { id: "asc" } });
export const ambilRuangById = (id: number) => prisma.ruang.findUnique({ where: { id } });
export const buatRuang = (data: {
  kode: string;
  nama: string;
  gedung: string;
  kapasitas: number;
  kategori: string;
}) => prisma.ruang.create({ data });
export const ubahRuang = (id: number, data: Partial<{ nama: string; kapasitas: number; tersedia: boolean }>) =>
  prisma.ruang.update({ where: { id }, data });
export const hapusRuang = (id: number) => prisma.ruang.delete({ where: { id } });
