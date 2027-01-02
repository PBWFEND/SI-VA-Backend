import { AppError } from "../errors/app-error.js";
import type { InputBukuBaru, InputBukuUpdate } from "../validation/buku.validation.js";

export interface Buku {
  id: number;
  judul: string;
  penulis: string;
  tahun: number;
  stok: number;
}

let seqId = 2;
const dataAwal: Buku[] = [
  { id: 1, judul: "Clean Code", penulis: "Robert Martin", tahun: 2008, stok: 5 },
  { id: 2, judul: "Refactoring", penulis: "Martin Fowler", tahun: 1999, stok: 3 },
];
let store: Buku[] = dataAwal.map((item) => ({ ...item }));

export const resetStoreBuku = (): void => {
  seqId = 2;
  store = dataAwal.map((item) => ({ ...item }));
};

export const daftarBuku = (): Buku[] => store;

export const detailBuku = (id: number): Buku => {
  const item = store.find((b) => b.id === id);
  if (!item) {
    throw new AppError(404, "NOT_FOUND", `Buku dengan id ${id} tidak ditemukan`);
  }
  return item;
};

export const buatBuku = (input: InputBukuBaru): Buku => {
  const duplikat = store.some(
    (b) =>
      b.judul.toLowerCase() === input.judul.toLowerCase() &&
      b.penulis.toLowerCase() === input.penulis.toLowerCase(),
  );
  if (duplikat) {
    throw new AppError(409, "CONFLICT", "Buku dengan judul dan penulis tersebut sudah ada");
  }

  seqId += 1;
  const baru: Buku = {
    id: seqId,
    judul: input.judul,
    penulis: input.penulis,
    tahun: input.tahun,
    stok: input.stok ?? 0,
  };
  store.push(baru);
  return baru;
};

export const updateBuku = (id: number, input: InputBukuUpdate): Buku => {
  const item = detailBuku(id);
  Object.assign(item, input);
  return item;
};

export const hapusBuku = (id: number): void => {
  const idx = store.findIndex((b) => b.id === id);
  if (idx === -1) {
    throw new AppError(404, "NOT_FOUND", `Buku dengan id ${id} tidak ditemukan`);
  }
  store.splice(idx, 1);
};
