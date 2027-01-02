import { conflictError, notFoundError } from "../errors/app-error.ts";
import type {
  DataBuku,
  FilterBuku,
} from "../validation/buku.validation.ts";

type Buku = DataBuku & {
  id: number;
};

// Data buku awal untuk pengujian dan demo.
const dataAwal: Buku[] = [
  {
    id: 1,
    judul: "Laskar Pelangi",
    penulis: "Andrea Hirata",
    tahun: 2005,
    stok: 10,
  },
  {
    id: 2,
    judul: "Bumi",
    penulis: "Tere Liye",
    tahun: 2014,
    stok: 8,
  },
];

const toko = new Map<number, Buku>(
  dataAwal.map((buku) => [buku.id, buku]),
);

let urutanId = 3;

/** Menampilkan daftar buku berdasarkan filter. */
export const daftarBuku = (
  filter: FilterBuku = {},
): Buku[] => {
  const judulCari = filter.judul?.toLowerCase();

  return [...toko.values()]
    .filter((buku) =>
      judulCari === undefined
        || buku.judul.toLowerCase().includes(judulCari)
    )
    .filter((buku) =>
      filter.minStok === undefined
        || buku.stok >= filter.minStok
    )
    .sort((a, b) => a.id - b.id);
};

/** Mengambil detail buku berdasarkan ID. */
export const ambilBuku = (id: number): Buku => {
  const buku = toko.get(id);

  if (buku === undefined) {
    throw notFoundError(
      `Buku dengan id ${id} tidak ditemukan`,
    );
  }

  return buku;
};

/** Menambahkan buku baru. */
export const buatBuku = (
  data: DataBuku,
): Buku => {
  const duplikat = [...toko.values()].some(
    (buku) =>
      buku.judul.toLowerCase() === data.judul.toLowerCase()
      && buku.penulis.toLowerCase() === data.penulis.toLowerCase(),
  );

  if (duplikat) {
    throw conflictError(
      "Buku dengan judul dan penulis tersebut sudah ada",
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

/** Mengosongkan data untuk kebutuhan pengujian. */
export const kosongkanToko = (): void => {
  toko.clear();
  urutanId = 1;
};
