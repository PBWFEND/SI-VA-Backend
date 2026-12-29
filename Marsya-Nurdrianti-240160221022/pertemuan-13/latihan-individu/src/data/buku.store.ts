import { conflictError, notFoundError } from "../errors/app-error.ts";

export interface Buku {
  id: number;
  judul: string;
  stok: number;
}

const store = new Map<number, Buku>();
let nextId = 1;

export function resetBukuStore(): void {
  store.clear();
  nextId = 1;
}

export function listBuku(judulFilter?: string): Buku[] {
  const rows = Array.from(store.values());
  if (!judulFilter || judulFilter.trim() === "") {
    return rows;
  }
  const keyword = judulFilter.trim().toLowerCase();
  return rows.filter((item) => item.judul.toLowerCase().includes(keyword));
}

export function getBukuById(id: number): Buku {
  const item = store.get(id);
  if (!item) {
    throw notFoundError(`Buku dengan ID ${id} tidak ditemukan`);
  }
  return item;
}

export function createBuku(judul: string, stok: number): Buku {
  const normalized = judul.trim().toLowerCase();
  for (const existing of store.values()) {
    if (existing.judul.trim().toLowerCase() === normalized) {
      throw conflictError(`Buku dengan judul "${judul.trim()}" sudah terdaftar`);
    }
  }

  const item: Buku = {
    id: nextId++,
    judul: judul.trim(),
    stok,
  };
  store.set(item.id, item);
  return item;
}

export function deleteBuku(id: number): void {
  if (!store.has(id)) {
    throw notFoundError(`Buku dengan ID ${id} tidak ditemukan`);
  }
  store.delete(id);
}
