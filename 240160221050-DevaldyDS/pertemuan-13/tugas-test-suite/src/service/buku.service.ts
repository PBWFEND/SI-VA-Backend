import { prisma } from "../../client.js";
import { notFoundError } from "../errors/app-error.js";

export const getAllBuku = async (minStok?: number) => {
  return await prisma.buku.findMany({
    ...(minStok !== undefined ? { where: { stok: { gte: minStok } } } : {}),
  });
};

export const getBukuById = async (id: number) => {
  const buku = await prisma.buku.findUnique({ where: { id } });
  if (!buku) {
    throw notFoundError(`Buku dengan id ${id} tidak ditemukan`);
  }
  return buku;
};

export const createBuku = async (data: {
  judul: string;
  penulis: string;
  tahun: number;
  stok?: number;
}) => {
  return await prisma.buku.create({ data });
};

export const updateBuku = async (
  id: number,
  data: {
    judul?: string;
    penulis?: string;
    tahun?: number;
    stok?: number;
  },
) => {
  return await prisma.buku.update({
    where: { id },
    data,
  });
};

export const deleteBuku = async (id: number) => {
  return await prisma.buku.delete({ where: { id } });
};
