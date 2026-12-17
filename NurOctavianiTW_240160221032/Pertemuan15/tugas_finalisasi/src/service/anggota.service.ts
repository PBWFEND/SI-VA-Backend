import { prisma } from "../db/prisma.ts";
import { notFoundError } from "../errors/app-error.ts";

export interface CreateAnggotaDTO {
  nama: string;
  nim: string;
  jurusan: string;
}

export interface UpdateAnggotaDTO {
  nama?: string;
  nim?: string;
  jurusan?: string;
}

export const findAll = async () => {
  return await prisma.anggota.findMany({ orderBy: { nama: "asc" } });
};

export const findById = async (id: number) => {
  const anggota = await prisma.anggota.findUnique({ where: { id } });
  if (!anggota) {
    throw notFoundError(`Anggota dengan ID '${id}' tidak ditemukan`);
  }
  return anggota;
};

export const create = async (data: CreateAnggotaDTO) => {
  return await prisma.anggota.create({
    data: {
      nama: data.nama.trim(),
      nim: data.nim.trim(),
      jurusan: data.jurusan.trim(),
    },
  });
};

export const update = async (id: number, data: UpdateAnggotaDTO) => {
  const updateData: UpdateAnggotaDTO = {};
  if (data.nama !== undefined) updateData.nama = data.nama.trim();
  if (data.nim !== undefined) updateData.nim = data.nim.trim();
  if (data.jurusan !== undefined) updateData.jurusan = data.jurusan.trim();

  return await prisma.anggota.update({ where: { id }, data: updateData });
};

export const deleteAnggota = async (id: number) => {
  return await prisma.anggota.delete({ where: { id } });
};

export { deleteAnggota as delete };

export const anggotaService = {
  findAll,
  findById,
  create,
  update,
  delete: deleteAnggota,
};

export default anggotaService;
