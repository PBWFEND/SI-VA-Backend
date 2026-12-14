import { prisma } from "../../client.ts";

type DataBuku = {
  judul: string;
  penulis: string;
  tahun: number;
  stok?: number;
};

type PerbaruiBuku = Partial<DataBuku>;

export const buatBuku = async (data: DataBuku) => {
  return prisma.buku.create({
    data: {
      judul: data.judul,
      penulis: data.penulis,
      tahun: data.tahun,
      ...(data.stok !== undefined && { stok: data.stok }),
    },
  });
};

export const ambilDaftarBuku = async (filter?: { penulis?: string; minStok?: number }) => {
  return prisma.buku.findMany({
    where: {
      ...(filter?.penulis !== undefined && { penulis: filter.penulis }),
      ...(filter?.minStok !== undefined && { stok: { gte: filter.minStok } }),
    },
    orderBy: { judul: "asc" },
  });
};

export const ambilBuku = async (id: number) => {
  return prisma.buku.findFirst({ where: { id } });
};

export const perbaruiBuku = async (id: number, data: PerbaruiBuku) => {
  return prisma.buku.update({
    where: { id },
    data: {
      ...(data.judul !== undefined && { judul: data.judul }),
      ...(data.penulis !== undefined && { penulis: data.penulis }),
      ...(data.tahun !== undefined && { tahun: data.tahun }),
      ...(data.stok !== undefined && { stok: data.stok }),
    },
  });
};

export const hapusBuku = async (id: number) => {
  return prisma.buku.delete({ where: { id } });
};
