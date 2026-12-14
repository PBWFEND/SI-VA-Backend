import { prisma } from "../../client.ts";
import { conflictError, notFoundError } from "../errors/app-error.ts";

export type CreateAnggotaDTO = {
  nama: string;
  nim: string;
  jurusan: string;
  penggunaId?: number | null;
};

export type UpdateAnggotaDTO = {
  nama?: string;
  nim?: string;
  jurusan?: string;
  penggunaId?: number | null;
};

export const findAll = async () => {
  return prisma.anggota.findMany({ orderBy: { nama: "asc" } });
};

export const findById = async (id: number) => {
  const anggota = await prisma.anggota.findUnique({ where: { id } });
  if (!anggota) {
    throw notFoundError(`Anggota dengan ID '${id}' tidak ditemukan`);
  }
  return anggota;
};

export const create = async (data: CreateAnggotaDTO) => {
  return prisma.anggota.create({
    data: {
      nama: data.nama.trim(),
      nim: data.nim.trim(),
      jurusan: data.jurusan.trim(),
      ...(data.penggunaId !== undefined ? { penggunaId: data.penggunaId } : {}),
    },
  });
};

export const update = async (id: number, data: UpdateAnggotaDTO) => {
  const updateData: UpdateAnggotaDTO = {};
  if (data.nama !== undefined) updateData.nama = data.nama.trim();
  if (data.nim !== undefined) updateData.nim = data.nim.trim();
  if (data.jurusan !== undefined) updateData.jurusan = data.jurusan.trim();
  if (data.penggunaId !== undefined) updateData.penggunaId = data.penggunaId;

  return prisma.anggota.update({
    where: { id },
    data: updateData,
  });
};

export const deleteAnggota = async (id: number) => {
  const adaPeminjaman = await prisma.peminjaman.count({ where: { anggotaId: id } });
  if (adaPeminjaman > 0) {
    throw conflictError("Anggota tidak dapat dihapus karena masih memiliki histori peminjaman");
  }
  return prisma.anggota.delete({ where: { id } });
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
