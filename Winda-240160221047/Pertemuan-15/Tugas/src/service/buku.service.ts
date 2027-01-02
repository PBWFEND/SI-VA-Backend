import { conflictError, notFoundError } from "../errors/app-error.ts";

export type DataBuku = {
  judul: string;
  penulis: string;
  tahun: number;
  stok: number;
};

export type Buku = DataBuku & {
  id: number;
};

export type FilterBuku = {
  judul?: string;
  penulis?: string;
};

const tokoBuku = new Map<number, Buku>();
let idBerikutnya = 1;

export const daftarBuku = (filter: FilterBuku = {}): Buku[] => {
  return [...tokoBuku.values()].filter((buku) => {
    const cocokJudul =
      !filter.judul ||
      buku.judul.toLowerCase().includes(filter.judul.toLowerCase());

    const cocokPenulis =
      !filter.penulis ||
      buku.penulis.toLowerCase().includes(filter.penulis.toLowerCase());

    return cocokJudul && cocokPenulis;
  });
};

export const cariBuku = (id: number): Buku => {
  const buku = tokoBuku.get(id);

  if (!buku) {
    throw notFoundError("Buku tidak ditemukan");
  }

  return buku;
};

export const tambahBuku = (data: DataBuku): Buku => {
  const duplikat = [...tokoBuku.values()].some(
    (buku) => buku.judul.toLowerCase() === data.judul.toLowerCase(),
  );

  if (duplikat) {
    throw conflictError("Judul buku sudah terdaftar");
  }

  const buku: Buku = {
    id: idBerikutnya++,
    ...data,
  };

  tokoBuku.set(buku.id, buku);
  return buku;
};

export const resetToko = (): void => {
  tokoBuku.clear();
  idBerikutnya = 1;
};

export const ukuranToko = (): number => tokoBuku.size;