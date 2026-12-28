import { conflictError, notFoundError } from "../errors/app-error.ts";
import type { DataBuku, FilterBuku } from "../validation/buku.validation.ts";

export type Buku = DataBuku & { id: number };

const toko = new Map<number, Buku>();
let urutanId = 1;

export const daftarBuku = (filter: FilterBuku = {}): Buku[] => {
  const judulCari = filter.judul?.toLowerCase();
  return [...toko.values()]
    .filter((buku) => judulCari === undefined || buku.judul.toLowerCase().includes(judulCari))
    .filter((buku) => filter.minStok === undefined || buku.stok >= filter.minStok)
    .sort((a, b) => a.id - b.id);
};

export const ambilBuku = (id: number): Buku => {
  const buku = toko.get(id);
  if (buku === undefined) throw notFoundError(`Buku dengan id ${id} tidak ditemukan`);
  return buku;
};

export const buatBuku = (data: DataBuku): Buku => {
  const duplikat = [...toko.values()].some(
    (buku) =>
      buku.judul.toLowerCase() === data.judul.toLowerCase() &&
      buku.penulis.toLowerCase() === data.penulis.toLowerCase(),
  );

  if (duplikat) throw conflictError("Buku dengan judul dan penulis tersebut sudah ada");

  const buku: Buku = { id: urutanId, ...data };
  urutanId += 1;
  toko.set(buku.id, buku);
  return buku;
};

// Latihan 1: hapus buku berdasarkan id
export const hapusBuku = (id: number): void => {
  const ada = toko.delete(id);
  if (!ada) throw notFoundError(`Buku dengan id ${id} tidak ditemukan`);
};

export const kosongkanToko = (): void => {
  toko.clear();
  urutanId = 1;
};
