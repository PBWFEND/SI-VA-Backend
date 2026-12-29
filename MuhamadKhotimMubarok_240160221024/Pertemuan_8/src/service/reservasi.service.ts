/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
 * Kelas : SI-VA
 */

import { prisma } from "../../prisma/client.ts";

export const buatReservasiTransaksi = async (input: {
  ruangId: number;
  penggunaId: number;
  tanggal: string;
  slotWaktu: string;
  keperluan: string;
  jumlahPeserta: number;
}) => {
  return prisma.$transaction(async (tx) => {
    const ruang = await tx.ruang.findUnique({ where: { id: input.ruangId } });
    if (!ruang) throw new Error("RUANG_TIDAK_DITEMUKAN");
    if (!ruang.tersedia) throw new Error("RUANG_TIDAK_TERSEDIA");
    if (input.jumlahPeserta > ruang.kapasitas) throw new Error("KAPASITAS_MELEBIHI");

    return tx.reservasi.create({
      data: input,
      include: { ruang: true, pengguna: { select: { id: true, nama: true, email: true } } },
    });
  });
};

export const daftarReservasi = () =>
  prisma.reservasi.findMany({
    include: { ruang: true, pengguna: { select: { id: true, nama: true, email: true } } },
    orderBy: { id: "desc" },
  });
