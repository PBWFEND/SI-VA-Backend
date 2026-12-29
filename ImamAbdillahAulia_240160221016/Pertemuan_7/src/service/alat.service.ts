/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

import { prisma } from "../../prisma/client.ts";

export const ambilSemuaAlat = () => prisma.alat.findMany({ orderBy: { id: "asc" } });
export const ambilAlatById = (id: number) => prisma.alat.findUnique({ where: { id } });
export const buatAlat = (data: {
  kode: string;
  nama: string;
  lokasi: string;
  jumlahTotal: number;
  jumlahTersedia: number;
  kategori: string;
}) => prisma.alat.create({ data });
export const ubahAlat = (id: number, data: Partial<{ nama: string; kondisi: string; jumlahTersedia: number }>) =>
  prisma.alat.update({ where: { id }, data });
export const hapusAlat = (id: number) => prisma.alat.delete({ where: { id } });
