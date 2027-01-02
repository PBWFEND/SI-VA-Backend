import { prisma } from "../../client.ts";
import {
  conflictError,
  notFoundError,
} from "../errors/app-error.ts";

export type DataBuku = {
  judul: string;
  penulis: string;
  tahun: number;
  stok: number;
};

export type FilterBuku = {
  judul?: string;
  penulis?: string;
};

export const daftarBuku = async (filter: FilterBuku = {}) => {
  return prisma.buku.findMany({
    where: {
      ...(filter.judul
        ? {
            judul: {
              contains: filter.judul,
            },
          }
        : {}),
      ...(filter.penulis
        ? {
            penulis: {
              contains: filter.penulis,
            },
          }
        : {}),
    },
    orderBy: {
      id: "asc",
    },
  });
};

export const cariBuku = async (id: number) => {
  const buku = await prisma.buku.findUnique({
    where: { id },
  });

  if (!buku) {
    throw notFoundError("Buku tidak ditemukan");
  }

  return buku;
};

export const tambahBuku = async (data: DataBuku) => {
  const duplikat = await prisma.buku.findFirst({
    where: {
      judul: {
        equals: data.judul,
      },
    },
  });

  if (duplikat) {
    throw conflictError("Judul buku sudah terdaftar");
  }

  return prisma.buku.create({
    data,
  });
};

export const ubahBuku = async (
  id: number,
  data: Partial<DataBuku>,
) => {
  await cariBuku(id);

  const duplikat = data.judul
    ? await prisma.buku.findFirst({
        where: {
          judul: {
            equals: data.judul,
          },
          id: {
            not: id,
          },
        },
      })
    : null;

  if (duplikat) {
    throw conflictError("Judul buku sudah terdaftar");
  }

  return prisma.buku.update({
    where: { id },
    data,
  });
};

export const hapusBuku = async (id: number) => {
  await cariBuku(id);

  return prisma.buku.delete({
    where: { id },
  });
};
