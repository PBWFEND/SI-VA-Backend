/**
 * Koneksi SQLite menggunakan modul bawaan node:sqlite.
 * Tujuan: menyediakan database persisten tanpa dependency native tambahan.
 */

import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import { ambilKonfigurasi } from "../config/env.ts";

let db: DatabaseSync | null = null;

const inisialisasiSkema = (database: DatabaseSync): void => {
  database.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nama TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('admin', 'anggota')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS buku (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      judul TEXT NOT NULL,
      penulis TEXT NOT NULL,
      penerbit TEXT NOT NULL DEFAULT '',
      tahun_terbit INTEGER,
      stok INTEGER NOT NULL DEFAULT 0 CHECK (stok >= 0),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(judul, penulis)
    );
  `);
};

export const ambilDb = (): DatabaseSync => {
  if (db) return db;
  const konfigurasi = ambilKonfigurasi();
  const lokasi = konfigurasi.databaseUrl;
  const dir = path.dirname(lokasi);
  if (dir && dir !== "." && !fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  db = new DatabaseSync(lokasi);
  inisialisasiSkema(db);
  return db;
};

export const tutupDb = (): void => {
  if (db) {
    db.close();
    db = null;
  }
};

export const resetDbUntukTest = (): void => {
  tutupDb();
};
