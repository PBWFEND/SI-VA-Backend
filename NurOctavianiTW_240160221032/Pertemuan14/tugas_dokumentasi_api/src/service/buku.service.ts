import { prisma } from "../db/prisma.ts";
import { notFoundError } from "../errors/app-error.ts";

export interface CreateBukuDTO {
  judul: string;
  penulis: string;
  penerbit?: string;
  tahun: number;
  stok: number;
}

export interface UpdateBukuDTO {
  judul?: string;
  penulis?: string;
  penerbit?: string;
  tahun?: number;
  stok?: number;
}

export interface FilterBukuDTO {
  judul?: string;
  minStok?: number;
}

export const findAll = async (filter: FilterBukuDTO = {}) => {
  return await prisma.buku.findMany({
    where: {
      ...(filter.judul ? { judul: { contains: filter.judul } } : {}),
      ...(filter.minStok !== undefined ? { stok: { gte: filter.minStok } } : {}),
    },
    orderBy: { judul: "asc" },
  });
};

export const findById = async (id: number) => {
  const buku = await prisma.buku.findUnique({ where: { id } });
  if (!buku) {
    throw notFoundError(`Data buku dengan ID '${id}' tidak ditemukan`);
  }
  return buku;
};

export const create = async (data: CreateBukuDTO) => {
  return await prisma.buku.create({
    data: {
      judul: data.judul.trim(),
      penulis: data.penulis.trim(),
      penerbit: data.penerbit !== undefined ? data.penerbit.trim() : null,
      tahun: data.tahun,
      stok: data.stok,
    },
  });
};

export const update = async (id: number, data: UpdateBukuDTO) => {
  const updateData: UpdateBukuDTO = {};
  if (data.judul !== undefined) updateData.judul = data.judul.trim();
  if (data.penulis !== undefined) updateData.penulis = data.penulis.trim();
  if (data.penerbit !== undefined) updateData.penerbit = data.penerbit.trim();
  if (data.tahun !== undefined) updateData.tahun = data.tahun;
  if (data.stok !== undefined) updateData.stok = data.stok;

  return await prisma.buku.update({ where: { id }, data: updateData });
};

export const deleteBuku = async (id: number) => {
  return await prisma.buku.delete({ where: { id } });
};

export { deleteBuku as delete };

export const bukuService = {
  findAll,
  findById,
  create,
  update,
  delete: deleteBuku,
};

export default bukuService;
