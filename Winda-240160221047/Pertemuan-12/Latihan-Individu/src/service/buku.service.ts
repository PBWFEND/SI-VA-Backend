import { prisma } from "../../client.ts";
import { notFoundError } from "../errors/app-error.ts";

export type DataBuku = {
  judul: string;
  penulis: string;
  tahun: number;
  stok: number;
};

export type FilterBuku = {
  judul?: string;
  minStok?: number;
};

export const daftarBuku = (filter: FilterBuku = {}) => {
  return prisma.buku.findMany({
    where: {
      ...(filter.judul
        ? {
            judul: {
              contains: filter.judul,
            },
          }
        : {}),
      ...(filter.minStok !== undefined
        ? {
            stok: {
              gte: filter.minStok,
            },
          }
        : {}),
    },
    orderBy: {
      id: "asc",
    },
  });
};

export const ambilBuku = async (id: number) => {
  const buku = await prisma.buku.findUnique({
    where: { id },
  });

  if (!buku) {
    throw notFoundError("Buku tidak ditemukan");
  }

  return buku;
};

export const buatBuku = (data: DataBuku) =>
  prisma.buku.create({ data });
