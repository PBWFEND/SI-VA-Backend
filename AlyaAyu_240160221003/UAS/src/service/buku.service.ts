import { prisma } from "../../client.ts";
import { conflictError, notFoundError } from "../errors/app-error.ts";

export type CreateBukuDTO = {
  isbn: string;
  judul: string;
  penulis: string;
  tahun: number;
  stok: number;
};

export type UpdateBukuDTO = {
  isbn?: string;
  judul?: string;
  penulis?: string;
  tahun?: number;
  stok?: number;
};

export type FilterBuku = {
  judul?: string;
  minStok?: number;
};

export const findAll = async (filter?: FilterBuku) => {
  return prisma.buku.findMany({
    where: {
      ...(filter?.judul !== undefined ? { judul: { contains: filter.judul } } : {}),
      ...(filter?.minStok !== undefined ? { stok: { gte: filter.minStok } } : {}),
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
  return prisma.buku.create({
    data: {
      isbn: data.isbn.trim(),
      judul: data.judul.trim(),
      penulis: data.penulis.trim(),
      tahun: data.tahun,
      stok: data.stok,
    },
  });
};

export const update = async (id: number, data: UpdateBukuDTO) => {
  const updateData: UpdateBukuDTO = {};
  if (data.isbn !== undefined) updateData.isbn = data.isbn.trim();
  if (data.judul !== undefined) updateData.judul = data.judul.trim();
  if (data.penulis !== undefined) updateData.penulis = data.penulis.trim();
  if (data.tahun !== undefined) updateData.tahun = data.tahun;
  if (data.stok !== undefined) updateData.stok = data.stok;

  return prisma.buku.update({
    where: { id },
    data: updateData,
  });
};

export const deleteBuku = async (id: number) => {
  const dipakai = await prisma.detailPeminjaman.count({ where: { bukuId: id } });
  if (dipakai > 0) {
    throw conflictError("Buku tidak dapat dihapus karena masih memiliki histori peminjaman");
  }
  return prisma.buku.delete({ where: { id } });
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
