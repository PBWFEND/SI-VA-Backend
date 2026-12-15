import { prisma } from "../../db.ts";
import { notFoundError } from "../errors/app-error.ts";
import type { AnggotaInputBersih } from "../validation/buku.validation.ts";

export const anggotaService = {
  async findAll() {
    return await prisma.anggota.findMany({ orderBy: { id: "asc" } });
  },
  async findById(id: number) {
    const a = await prisma.anggota.findUnique({ where: { id } });
    if (!a) throw notFoundError(`Anggota dengan id ${id} tidak ditemukan`);
    return a;
  },
  async create(data: AnggotaInputBersih) {
    return await prisma.anggota.create({ data });
  },
  async delete(id: number) {
    return await prisma.anggota.delete({ where: { id } });
  },
};
