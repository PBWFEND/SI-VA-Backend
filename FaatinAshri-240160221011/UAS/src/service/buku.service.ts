/**
 * Service resource buku: CRUD dengan SQLite.
 */

import { ambilDb } from "./db.ts";
import { conflictError, notFoundError } from "../errors/app-error.ts";
import type { DataBuku, DataBukuUpdate, FilterBuku } from "../validation/buku.validation.ts";

type BukuRow = {
  id: number;
  judul: string;
  penulis: string;
  penerbit: string;
  tahun_terbit: number | null;
  stok: number;
  created_at: string;
  updated_at: string;
};

export type Buku = {
  id: number;
  judul: string;
  penulis: string;
  penerbit: string;
  tahunTerbit: number | null;
  stok: number;
  createdAt: string;
  updatedAt: string;
};

const keBuku = (row: BukuRow): Buku => ({
  id: row.id,
  judul: row.judul,
  penulis: row.penulis,
  penerbit: row.penerbit,
  tahunTerbit: row.tahun_terbit,
  stok: row.stok,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const pesanUnik = (err: unknown): boolean => {
  return err instanceof Error && err.message.toLowerCase().includes("unique constraint");
};

export const daftarBuku = (filter: FilterBuku = {}): Buku[] => {
  const db = ambilDb();
  if (filter.judul && filter.judul.trim() !== "") {
    const rows = db
      .prepare("SELECT * FROM buku WHERE LOWER(judul) LIKE ? ORDER BY id ASC")
      .all(`%${filter.judul.toLowerCase()}%`) as unknown as BukuRow[];
    return rows.map(keBuku);
  }
  const rows = db.prepare("SELECT * FROM buku ORDER BY id ASC").all() as unknown as BukuRow[];
  return rows.map(keBuku);
};

export const ambilBuku = (id: number): Buku => {
  const db = ambilDb();
  const row = db.prepare("SELECT * FROM buku WHERE id = ?").get(id) as BukuRow | undefined;
  if (!row) throw notFoundError(`Buku dengan id ${id} tidak ditemukan`);
  return keBuku(row);
};

export const buatBuku = (data: DataBuku): Buku => {
  const db = ambilDb();
  try {
    const info = db
      .prepare(
        `INSERT INTO buku (judul, penulis, penerbit, tahun_terbit, stok)
         VALUES (?, ?, ?, ?, ?)`,
      )
      .run(data.judul, data.penulis, data.penerbit, data.tahunTerbit, data.stok);
    return ambilBuku(Number(info.lastInsertRowid));
  } catch (err) {
    if (pesanUnik(err)) throw conflictError("Buku dengan judul dan penulis yang sama sudah ada");
    throw err;
  }
};

export const perbaruiBuku = (id: number, data: DataBukuUpdate): Buku => {
  const db = ambilDb();
  ambilBuku(id); // pastikan ada

  const field: string[] = [];
  const nilai: Array<string | number | null> = [];
  if (data.judul !== undefined) { field.push("judul = ?"); nilai.push(data.judul); }
  if (data.penulis !== undefined) { field.push("penulis = ?"); nilai.push(data.penulis); }
  if (data.penerbit !== undefined) { field.push("penerbit = ?"); nilai.push(data.penerbit); }
  if (data.tahunTerbit !== undefined) { field.push("tahun_terbit = ?"); nilai.push(data.tahunTerbit); }
  if (data.stok !== undefined) { field.push("stok = ?"); nilai.push(data.stok); }
  field.push("updated_at = datetime('now')");

  try {
    const params: Array<string | number | null> = [...nilai, id];
    db.prepare(`UPDATE buku SET ${field.join(", ")} WHERE id = ?`).run(...params);
  } catch (err) {
    if (pesanUnik(err)) throw conflictError("Buku dengan judul dan penulis yang sama sudah ada");
    throw err;
  }
  return ambilBuku(id);
};

export const hapusBuku = (id: number): void => {
  const db = ambilDb();
  ambilBuku(id); // pastikan ada
  db.prepare("DELETE FROM buku WHERE id = ?").run(id);
};
