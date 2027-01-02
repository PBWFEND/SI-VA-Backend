import {
  conflictError,
  notFoundError,
} from "../errors/app-error.ts";

import type {
  DataBuku,
  FilterBuku,
} from "../validation/buku.validation.ts";

type Buku = DataBuku & {
  id: number;
};

const toko = new Map<number, Buku>();
let urutanId = 1;

export const daftarBuku = (
  filter: FilterBuku = {},
): Buku[] => {
  const judulCari = filter.judul?.toLowerCase();

  return [...toko.values()]
    .filter(
      (buku) =>
        judulCari === undefined ||
        buku.judul.toLowerCase().includes(judulCari),
    )
    .filter(
      (buku) =>
        filter.minStok === undefined ||
        buku.stok >= filter.minStok,
    )
    .sort((a, b) => a.id - b.id);
};

export const ambilBuku = (id: number): Buku => {
  const buku = toko.get(id);

  if (buku === undefined) {
    throw notFoundError(
      `Buku dengan id ${id} tidak ditemukan`,
    );
  }

  return buku;
};

export const buatBuku = (data: DataBuku): Buku => {
  const duplikat = [...toko.values()].some(
    (buku) =>
      buku.judul.toLowerCase() === data.judul.toLowerCase() &&
      buku.penulis.toLowerCase() === data.penulis.toLowerCase(),
  );

  if (duplikat) {
  throw conflictError(
    "Data buku sudah terdaftar",
  );
}

  const buku: Buku = {
    id: urutanId,
    ...data,
  };

  urutanId += 1;
  toko.set(buku.id, buku);

  return buku;
};

export const hapusBuku = (id: number): void => {
  ambilBuku(id);
  toko.delete(id);
};

export const kosongkanToko = (): void => {
  toko.clear();
  urutanId = 1;
};