import { prisma } from "../../client.ts";

export const ambilSemuaBuku = (minStok?: number) => {
  return prisma.buku.findMany({
    where: minStok !== undefined
      ? { stok: { gte: minStok } }
      : {},
    orderBy: { id: "asc" },
  });
};

export const ambilBukuById = (id: number) => {
  return prisma.buku.findUnique({
    where: { id },
  });
};

export const tambahBuku = (data: {
  judul: string;
  penulis: string;
  tahun: number;
  stok: number;
}) => {
  return prisma.buku.create({ data });
};

export const ubahBuku = (
  id: number,
  data: Partial<{
    judul: string;
    penulis: string;
    tahun: number;
    stok: number;
  }>
) => {
  return prisma.buku.update({
    where: { id },
    data,
  });
};

export const hapusBuku = (id: number) => {
  return prisma.buku.delete({
    where: { id },
  });
};
