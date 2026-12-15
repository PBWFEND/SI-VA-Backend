import { prisma } from "../../db.ts";
import { notFoundError } from "../errors/app-error.ts";
import type { AnggotaBaruInput } from "../validation/perpustakaan.validation.ts";

export const anggotaService = {
  async findAll() {
    return await prisma.anggota.findMany({ orderBy: { id: "asc" } });
  },

  async findById(id: number) {
    const anggota = await prisma.anggota.findUnique({ where: { id } });
    if (!anggota) throw notFoundError(`Anggota dengan id ${id} tidak ditemukan`);
    return anggota;
  },

  async create(data: AnggotaBaruInput) {
    return await prisma.anggota.create({ data });
  },

  async delete(id: number) {
    return await prisma.anggota.delete({ where: { id } });
  },
};
