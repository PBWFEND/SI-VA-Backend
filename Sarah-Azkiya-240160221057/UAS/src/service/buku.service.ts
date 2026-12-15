import { prisma } from "../../db.ts";
import { notFoundError } from "../errors/app-error.ts";
import type { BukuBaruInput, BukuFilterInput } from "../validation/perpustakaan.validation.ts";

export const bukuService = {
  async findAll(filter: BukuFilterInput = {}) {
    const where: Record<string, unknown> = {};
    if (filter.judul !== undefined) where.judul = { contains: filter.judul };
    if (filter.penulis !== undefined) where.penulis = { contains: filter.penulis };
    if (filter.minStok !== undefined) where.stok = { gte: filter.minStok };
    return await prisma.buku.findMany({ where, orderBy: { id: "asc" } });
  },

  async findById(id: number) {
    const buku = await prisma.buku.findUnique({ where: { id } });
    if (!buku) throw notFoundError(`Buku dengan id ${id} tidak ditemukan`);
    return buku;
  },

  async create(data: BukuBaruInput) {
    return await prisma.buku.create({ data });
  },

  async update(id: number, data: Partial<BukuBaruInput>) {
    return await prisma.buku.update({ where: { id }, data });
  },

  async delete(id: number) {
    return await prisma.buku.delete({ where: { id } });
  },
};
