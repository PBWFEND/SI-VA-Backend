import { prisma } from "../../client.ts";
import { conflictError, notFoundError } from "../errors/app-error.ts";
import type { BukuFilterBersih, BukuInputBersih } from "../validation/buku.validation.ts";

export const bukuService = {
  async findAll(filter: BukuFilterBersih = {}) {
    const where: Record<string, unknown> = {};
    if (filter.judul !== undefined) {
      where.judul = { contains: filter.judul };
    }
    if (filter.minStok !== undefined) {
      where.stok = { gte: filter.minStok };
    }
    return await prisma.buku.findMany({ where, orderBy: { id: "asc" } });
  },

  async findById(id: number) {
    const buku = await prisma.buku.findUnique({ where: { id } });
    if (!buku) throw notFoundError(`Buku dengan id ${id} tidak ditemukan`);
    return buku;
  },

  async create(data: BukuInputBersih) {
    // Cek duplikat case-insensitive agar "clean code" dan "Clean Code" oleh penulis sama terdeteksi sebagai CONFLICT
    const existing = await prisma.buku.findMany({
      where: {
        judul: data.judul,
        penulis: data.penulis,
      },
    });
    const all =
      existing.length > 0
        ? existing
        : await prisma.buku.findMany();
    const dup = all.find(
      (b) =>
        b.judul.toLowerCase() === data.judul.toLowerCase() &&
        b.penulis.toLowerCase() === data.penulis.toLowerCase()
    );
    if (dup) {
      throw conflictError("Buku dengan judul dan penulis tersebut sudah terdaftar");
    }

    return await prisma.buku.create({ data });
  },

  async update(id: number, data: Partial<BukuInputBersih>) {
    return await prisma.buku.update({ where: { id }, data });
  },

  async delete(id: number) {
    return await prisma.buku.delete({ where: { id } });
  },
};
