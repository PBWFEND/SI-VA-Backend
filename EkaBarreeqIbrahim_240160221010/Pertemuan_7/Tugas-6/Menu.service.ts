/**
 * Pertemuan 7 — CRUD REST API: Service Layer (E-Warung Kampus)
 * Nama  : Eka Barreeq Ibrahim
 * NIM   : 240160221010
 * Kelas : SI-VA
 *
 * Tujuan: memusatkan seluruh operasi Prisma Client untuk resource menu,
 *         tanpa mengetahui kode status maupun format response HTTP.
 */

import { prisma } from "../../client.ts";

export type DataMenu = {
  nama: string;
  kategori: string;
  harga: number;
  stok?: number;
  tersedia?: boolean;
};

export type PerbaruiMenu = Partial<DataMenu>;

export type FilterMenu = {
  kategori?: string;
  tersedia?: boolean;
  maxHarga?: number;
  search?: string;
};

export const buatMenu = async (data: DataMenu) => {
  return prisma.menu.create({
    data: {
      nama: data.nama,
      kategori: data.kategori,
      harga: data.harga,
      ...(data.stok !== undefined && { stok: data.stok }),
      ...(data.tersedia !== undefined && { tersedia: data.tersedia }),
    },
  });
};

export const ambilDaftarMenu = async (filter?: FilterMenu) => {
  return prisma.menu.findMany({
    where: {
      ...(filter?.kategori !== undefined && { kategori: filter.kategori }),
      ...(filter?.tersedia !== undefined && { tersedia: filter.tersedia }),
      ...(filter?.maxHarga !== undefined && { harga: { lte: filter.maxHarga } }),
      ...(filter?.search !== undefined && { nama: { contains: filter.search } }),
    },
    orderBy: { nama: "asc" },
  });
};

export const ambilMenu = async (id: number) => {
  return prisma.menu.findUnique({ where: { id } });
};

export const perbaruiMenu = async (id: number, data: PerbaruiMenu) => {
  return prisma.menu.update({
    where: { id },
    data: {
      ...(data.nama !== undefined && { nama: data.nama }),
      ...(data.kategori !== undefined && { kategori: data.kategori }),
      ...(data.harga !== undefined && { harga: data.harga }),
      ...(data.stok !== undefined && { stok: data.stok }),
      ...(data.tersedia !== undefined && { tersedia: data.tersedia }),
    },
  });
};

export const hapusMenu = async (id: number) => {
  return prisma.menu.delete({ where: { id } });
};