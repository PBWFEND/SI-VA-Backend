import { prisma } from "../../client.ts";
import { notFoundError } from "../errors/app-error.ts";

export interface CreateBukuDTO {
  judul: string;
  penulis: string;
  tahun: number;
  stok: number;
}

export interface UpdateBukuDTO {
  judul?: string;
  penulis?: string;
  tahun?: number;
  stok?: number;
}

export const bukuService = {
  async findAll(filter: { minStok?: number; judul?: string } = {}) {
    const where: Record<string, unknown> = {};
    if (filter.minStok !== undefined) {
      where.stok = { gte: filter.minStok };
    }
    if (filter.judul !== undefined) {
      where.judul = { contains: filter.judul };
    }
    return await prisma.buku.findMany({ where, orderBy: { id: "asc" } });
  },

  async findById(id: number) {
    const buku = await prisma.buku.findUnique({ where: { id } });
    if (!buku) {
      throw notFoundError(`Buku dengan id ${id} tidak ditemukan`);
    }
    return buku;
  },

  async create(data: CreateBukuDTO) {
    // Prisma error P2002 dibiarkan mengalir ke centralized error handler -> 409 CONFLICT
    return await prisma.buku.create({
      data: {
        judul: data.judul.trim(),
        penulis: data.penulis.trim(),
        tahun: data.tahun,
        stok: data.stok,
      },
    });
  },

  async update(id: number, data: UpdateBukuDTO) {
    // Prisma error P2025 / P2002 dibiarkan mengalir ke centralized error handler
    return await prisma.buku.update({
      where: { id },
      data,
    });
  },

  async delete(id: number) {
    // Prisma error P2025 dibiarkan mengalir ke centralized error handler -> 404 NOT_FOUND
    return await prisma.buku.delete({ where: { id } });
  },
};
