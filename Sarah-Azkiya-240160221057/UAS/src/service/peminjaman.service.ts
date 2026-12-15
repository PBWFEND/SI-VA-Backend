import { prisma } from "../../db.ts";
import { conflictError, notFoundError } from "../errors/app-error.ts";
import type { UserJwtPayload } from "../middleware/auth.middleware.ts";
import type { PeminjamanBaruInput } from "../validation/perpustakaan.validation.ts";

const selectPeminjaman = {
  id: true,
  bukuId: true,
  anggotaId: true,
  petugasId: true,
  jumlah: true,
  status: true,
  tanggalPinjam: true,
  tanggalJatuhTempo: true,
  tanggalKembali: true,
  buku: { select: { id: true, isbn: true, judul: true, penulis: true, stok: true } },
  anggota: { select: { id: true, nim: true, nama: true, jurusan: true } },
  petugas: { select: { id: true, nama: true, role: true } },
} as const;

export const peminjamanService = {
  async findAll(user: UserJwtPayload) {
    if (user.role === "staf" || user.role === "dosen") {
      return await prisma.peminjaman.findMany({
        select: selectPeminjaman,
        orderBy: { id: "desc" },
      });
    }
    return await prisma.peminjaman.findMany({
      where: { anggota: { nim: user.nim } },
      select: selectPeminjaman,
      orderBy: { id: "desc" },
    });
  },

  /**
   * Membuat transaksi peminjaman buku secara atomik menggunakan Prisma $transaction.
   * Memastikan stok mencukupi dan stok buku berkurang konsisten dengan catatan peminjaman.
   */
  async pinjam(petugasId: number, data: PeminjamanBaruInput) {
    return await prisma.$transaction(async (tx) => {
      const buku = await tx.buku.findUnique({ where: { id: data.bukuId } });
      if (!buku) throw notFoundError(`Buku dengan id ${data.bukuId} tidak ditemukan`);

      const anggota = await tx.anggota.findUnique({ where: { id: data.anggotaId } });
      if (!anggota) throw notFoundError(`Anggota dengan id ${data.anggotaId} tidak ditemukan`);

      if (buku.stok < data.jumlah) {
        throw conflictError(
          `Stok buku '${buku.judul}' tidak mencukupi (tersedia: ${buku.stok}, diminta: ${data.jumlah})`
        );
      }

      await tx.buku.update({
        where: { id: buku.id },
        data: { stok: { decrement: data.jumlah } },
      });

      const jatuhTempo = new Date(Date.now() + data.lamaHari * 24 * 60 * 60 * 1000);
      return await tx.peminjaman.create({
        data: {
          bukuId: buku.id,
          anggotaId: anggota.id,
          petugasId,
          jumlah: data.jumlah,
          status: "DIPINJAM",
          tanggalJatuhTempo: jatuhTempo,
        },
        select: selectPeminjaman,
      });
    });
  },

  /**
   * Memproses pengembalian buku secara atomik menggunakan Prisma $transaction.
   * Mencegah pengembalian ganda dan mengembalikan stok buku secara konsisten.
   */
  async kembalikan(peminjamanId: number) {
    return await prisma.$transaction(async (tx) => {
      const pinjam = await tx.peminjaman.findUnique({ where: { id: peminjamanId } });
      if (!pinjam) {
        throw notFoundError(`Transaksi peminjaman dengan id ${peminjamanId} tidak ditemukan`);
      }
      if (pinjam.status === "DIKEMBALIKAN") {
        throw conflictError("Transaksi peminjaman ini sudah dikembalikan sebelumnya");
      }

      await tx.buku.update({
        where: { id: pinjam.bukuId },
        data: { stok: { increment: pinjam.jumlah } },
      });

      return await tx.peminjaman.update({
        where: { id: peminjamanId },
        data: {
          status: "DIKEMBALIKAN",
          tanggalKembali: new Date(),
        },
        select: selectPeminjaman,
      });
    });
  },
};
