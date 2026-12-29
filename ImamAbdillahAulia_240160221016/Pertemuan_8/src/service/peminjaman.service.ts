/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

import { prisma } from "../../prisma/client.ts";

export const buatPeminjamanTransaksi = async (input: {
  alatId: number;
  penggunaId: number;
  tanggalPinjam: string;
  tanggalKembali: string;
  jumlahPinjam: number;
  keperluan: string;
}) => {
  return prisma.$transaction(async (tx) => {
    const alat = await tx.alat.findUnique({ where: { id: input.alatId } });
    if (!alat) throw new Error("ALAT_TIDAK_DITEMUKAN");
    if (alat.kondisi !== "BAIK") throw new Error("ALAT_TIDAK_LAIK");
    if (input.jumlahPinjam <= 0 || input.jumlahPinjam > alat.jumlahTersedia) {
      throw new Error("STOK_TIDAK_CUKUP");
    }

    await tx.alat.update({
      where: { id: alat.id },
      data: { jumlahTersedia: { decrement: input.jumlahPinjam } },
    });

    return tx.peminjaman.create({
      data: input,
      include: { alat: true, pengguna: { select: { id: true, nama: true, email: true } } },
    });
  });
};

export const daftarPeminjaman = () =>
  prisma.peminjaman.findMany({
    include: { alat: true, pengguna: { select: { id: true, nama: true, email: true } } },
    orderBy: { id: "desc" },
  });
