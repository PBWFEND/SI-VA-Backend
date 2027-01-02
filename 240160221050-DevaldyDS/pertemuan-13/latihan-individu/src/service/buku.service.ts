import { conflictError, notFoundError } from "../errors/app-error.js";
import type { DataBukuBersih, FilterBuku } from "../validation/buku.validation.js";

export interface Buku {
  id: number;
  judul: string;
  penulis: string;
  stok: number;
}

const toko = new Map<number, Buku>();
let nextId = 1;

export const kosongkanToko = (): void => {
  toko.clear();
  nextId = 1;
};

export const bersihkanToko = kosongkanToko;

export const ambilSemuaBuku = (filter: FilterBuku = {}): Buku[] => {
  let daftar = Array.from(toko.values());

  if (filter.minStok !== undefined) {
    daftar = daftar.filter((buku) => buku.stok >= filter.minStok!);
  }

  if (filter.judul !== undefined) {
    const kataKunci = filter.judul.toLowerCase();
    daftar = daftar.filter((buku) =>
      buku.judul.toLowerCase().includes(kataKunci),
    );
  }

  return daftar;
};

export const ambilBukuById = (id: number): Buku => {
  const buku = toko.get(id);
  if (!buku) {
    throw notFoundError(`Buku dengan id ${id} tidak ditemukan`);
  }
  return buku;
};

export const tambahBukuBaru = (data: DataBukuBersih): Buku => {
  const duplikat = Array.from(toko.values()).some(
    (buku) =>
      buku.judul.toLowerCase() === data.judul.toLowerCase() &&
      buku.penulis.toLowerCase() === data.penulis.toLowerCase(),
  );

  if (duplikat) {
    throw conflictError("Buku dengan judul dan penulis yang sama sudah terdaftar");
  }

  const buku: Buku = { id: nextId++, ...data };
  toko.set(buku.id, buku);
  return buku;
};

export const hapusBukuById = (id: number): void => {
  const terhapus = toko.delete(id);
  if (!terhapus) {
    throw notFoundError(`Buku dengan id ${id} tidak ditemukan`);
  }
};
