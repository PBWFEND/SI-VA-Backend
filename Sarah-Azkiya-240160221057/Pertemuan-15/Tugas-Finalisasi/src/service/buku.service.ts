import { prisma } from "../../db.ts";
import { conflictError, notFoundError } from "../errors/app-error.ts";
import type { BukuInputBersih } from "../validation/buku.validation.ts";

export const bukuService = {
  async findAll() {
    return await prisma.buku.findMany({ orderBy: { id: "asc" } });
  },
  async findById(id: number) {
    const buku = await prisma.buku.findUnique({ where: { id } });
    if (!buku) throw notFoundError(`Buku dengan id ${id} tidak ditemukan`);
    return buku;
  },
  async create(data: BukuInputBersih) {
    const all = await prisma.buku.findMany();
    const dup = all.find(
      (b) =>
        b.judul.toLowerCase() === data.judul.toLowerCase() &&
        b.penulis.toLowerCase() === data.penulis.toLowerCase()
    );
    if (dup) throw conflictError("Buku dengan judul dan penulis tersebut sudah ada");
    return await prisma.buku.create({ data });
  },
  async delete(id: number) {
    return await prisma.buku.delete({ where: { id } });
  },
};
