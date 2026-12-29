import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { conflictError, notFoundError } from "../errors/app-error.ts";
import type { DataBuku, FilterBuku } from "../validation/buku.validation.ts";

export type Buku = DataBuku & { id: number };

// Membaca path database dari environment DATABASE_URL (format: file:./data/perpustakaan.db)
const rawDbUrl = process.env.DATABASE_URL ?? "file:./data/perpustakaan.db";
const dbPath = rawDbUrl.startsWith("file:") ? rawDbUrl.slice(5) : rawDbUrl;

if (dbPath !== ":memory:") {
  const dir = path.dirname(path.resolve(dbPath));
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

const db = new DatabaseSync(dbPath === ":memory:" ? ":memory:" : path.resolve(dbPath));

// Membuat tabel buku secara otomatis jika belum ada
db.exec(`
  CREATE TABLE IF NOT EXISTS buku (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    judul TEXT NOT NULL,
    penulis TEXT NOT NULL,
    stok INTEGER NOT NULL CHECK (stok >= 0)
  );
`);

/** Menyediakan jumlah data untuk pemeriksaan kesiapan tanpa membuka isi penyimpanan. */
export const ukuranToko = (): number => {
  const row = db.prepare("SELECT COUNT(*) as total FROM buku").get() as { total: number };
  return row.total;
};

/**
 * Mengembalikan daftar buku yang cocok dengan filter. Urutan id dijaga agar
 * contoh pada dokumentasi dan assertion pada test tetap konsisten.
 */
export const daftarBuku = (filter: FilterBuku = {}): Buku[] => {
  const clauses: string[] = [];
  const params: Array<string | number> = [];

  if (filter.judul !== undefined) {
    clauses.push("LOWER(judul) LIKE ?");
    params.push(`%${filter.judul.toLowerCase()}%`);
  }

  if (filter.minStok !== undefined) {
    clauses.push("stok >= ?");
    params.push(filter.minStok);
  }

  const where = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
  const sql = `SELECT id, judul, penulis, stok FROM buku ${where} ORDER BY id ASC`;

  return db.prepare(sql).all(...params) as Buku[];
};

/** Mengambil satu buku; ketiadaan data diterjemahkan menjadi AppError 404. */
export const ambilBuku = (id: number): Buku => {
  const buku = db
    .prepare("SELECT id, judul, penulis, stok FROM buku WHERE id = ?")
    .get(id) as Buku | undefined;

  if (buku === undefined) throw notFoundError(`Buku dengan id ${id} tidak ditemukan`);
  return buku;
};

/**
 * Membuat buku baru. Perbandingan huruf kecil membuat `Clean Code` dan
 * `clean code` dianggap sebagai data yang sama.
 */
export const buatBuku = (data: DataBuku): Buku => {
  const duplikat = db
    .prepare(
      "SELECT id FROM buku WHERE LOWER(judul) = LOWER(?) AND LOWER(penulis) = LOWER(?)"
    )
    .get(data.judul, data.penulis) as { id: number } | undefined;

  if (duplikat !== undefined) {
    throw conflictError("Buku dengan judul dan penulis tersebut sudah ada");
  }

  const result = db
    .prepare("INSERT INTO buku (judul, penulis, stok) VALUES (?, ?, ?)")
    .run(data.judul, data.penulis, data.stok);

  return {
    id: Number(result.lastInsertRowid),
    ...data,
  };
};

/** Mengosongkan penyimpanan dan mengulang nomor id; dipakai test integrasi. */
export const kosongkanToko = (): void => {
  db.exec("DELETE FROM buku;");
  db.exec("DELETE FROM sqlite_sequence WHERE name = 'buku';");
};