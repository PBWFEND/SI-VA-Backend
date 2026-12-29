/**
 * Pertemuan 15 — Konfigurasi environment untuk deployment.
 * Tujuan: membaca variabel lingkungan sekali di awal proses, memeriksa nilai yang
 *         wajib, dan menghentikan proses sebelum server membuka port jika ada yang salah.
 * Cara menjalankan: diimpor oleh app.ts, server.ts, dan scripts/preflight.ts.
 * Contoh pengujian: `NODE_ENV=production npm run preflight` tanpa DATABASE_URL
 *                   berhenti dengan daftar masalah yang menyebut variabel tersebut.
 */

import type { Lingkungan, TingkatLog } from "./jenis.ts";

/** Kegagalan konfigurasi membawa seluruh masalah, bukan hanya yang pertama ditemukan. */
export class KonfigurasiError extends Error {
  readonly masalah: string[];

  constructor(masalah: string[]) {
    super(`Konfigurasi tidak valid: ${masalah.join("; ")}`);
    this.name = "KonfigurasiError";
    this.masalah = masalah;
  }
}

/** Bentuk konfigurasi yang sudah divalidasi dan dipakai lapisan lain. */
export type Konfigurasi = {
  lingkungan: Lingkungan;
  port: number;
  versi: string;
  namaAplikasi: string;
  logLevel: TingkatLog;
  databaseUrl: string;
  corsOrigin: string;
};

/** Membaca teks yang sudah dibuang spasi di ujungnya. */
const bacaTeks = (env: NodeJS.ProcessEnv, nama: string): string => {
  const mentah = env[nama];
  return typeof mentah === "string" ? mentah.trim() : "";
};

/**
 * NODE_ENV menentukan perilaku aplikasi. Nilai kosong dianggap development,
 * sedangkan nilai asing dicatat sebagai masalah agar salah tulis tidak lolos
 * ke lingkungan production.
 */
const bacaLingkungan = (env: NodeJS.ProcessEnv, masalah: string[]): Lingkungan => {
  const nilai = bacaTeks(env, "NODE_ENV");
  if (nilai === "") return "development";
  if (nilai === "development" || nilai === "test" || nilai === "production") return nilai;
  masalah.push(`NODE_ENV harus development, test, atau production (diterima "${nilai}")`);
  return "development";
};

/**
 * PORT harus bilangan bulat pada rentang port TCP. Nilai di luar rentang tidak
 * dicadangkan diam-diam karena server yang berjalan pada port salah lebih sulit
 * dilacak daripada proses yang berhenti saat start.
 */
const bacaPort = (env: NodeJS.ProcessEnv, masalah: string[]): number => {
  const nilai = bacaTeks(env, "PORT");
  if (nilai === "") return 3015;
  const angka = Number(nilai);
  if (!Number.isInteger(angka) || angka < 1 || angka > 65535) {
    masalah.push(`PORT harus bilangan bulat 1 sampai 65535 (diterima "${nilai}")`);
    return 3015;
  }
  return angka;
};

/** LOG_LEVEL di luar daftar dianggap salah, bukan diganti diam-diam. */
const bacaTingkatLog = (env: NodeJS.ProcessEnv, masalah: string[]): TingkatLog => {
  const nilai = bacaTeks(env, "LOG_LEVEL").toLowerCase();
  if (nilai === "") return "info";
  if (nilai === "debug" || nilai === "info" || nilai === "warn" || nilai === "error") return nilai;
  masalah.push(`LOG_LEVEL harus debug, info, warn, atau error (diterima "${nilai}")`);
  return "info";
};

/**
 * CORS_ORIGIN menentukan domain asal yang diizinkan. Nilai kosong dianggap "*";
 * jika diisi, harus berupa "*" atau URL http:// / https:// yang valid.
 */
const bacaCorsOrigin = (env: NodeJS.ProcessEnv, masalah: string[]): string => {
  const nilai = bacaTeks(env, "CORS_ORIGIN");
  if (nilai === "" || nilai === "*") return nilai === "" ? "*" : nilai;
  const daftarOrigin = nilai.split(",").map((item) => item.trim()).filter(Boolean);
  const semuaValid = daftarOrigin.length > 0 && daftarOrigin.every((item) => {
    try {
      const parsed = new URL(item);
      return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
      return false;
    }
  });
  if (!semuaValid) {
    masalah.push(`CORS_ORIGIN harus "*" atau URL http:// / https:// yang valid (diterima "${nilai}")`);
    return "*";
  }
  return daftarOrigin.join(",");
};

/**
 * URL database disamarkan sebelum dicetak pada log atau preflight. Kata sandi
 * dan nama pengguna tidak boleh muncul pada keluaran yang disimpan tim.
 */
export const samarkanDatabaseUrl = (nilai: string): string => {
  if (nilai === "") return "(belum diisi)";
  const pola = /^(?<skema>[a-z]+:\/\/)(?<akun>[^@/]+@)?(?<sisa>.*)$/i;
  const cocok = pola.exec(nilai);
  if (cocok?.groups === undefined) return nilai;
  const akun = cocok.groups.akun === undefined ? "" : "***@";
  return `${cocok.groups.skema}${akun}${cocok.groups.sisa}`;
};

/**
 * Membaca seluruh konfigurasi dari objek environment yang diberikan. Parameter
 * eksplisit membuat fungsi ini dapat diuji tanpa mengubah process.env global.
 */
export const bacaKonfigurasi = (env: NodeJS.ProcessEnv): Konfigurasi => {
  const masalah: string[] = [];
  const lingkungan = bacaLingkungan(env, masalah);
  const port = bacaPort(env, masalah);
  const logLevel = bacaTingkatLog(env, masalah);
  const corsOrigin = bacaCorsOrigin(env, masalah);
  const versi = bacaTeks(env, "APP_VERSION") || "1.0.0";
  const namaAplikasi = bacaTeks(env, "APP_NAME") || "API Perpustakaan";
  const databaseUrl = bacaTeks(env, "DATABASE_URL");

  // Pada production, alamat database wajib hadir. Contoh praktikum belum membuka
  // koneksi database, tetapi pemeriksaan ini menjaga agar deployment tidak berjalan
  // tanpa variabel yang dibutuhkan layanan produksi.
  if (lingkungan === "production" && databaseUrl === "") {
    masalah.push("DATABASE_URL wajib diisi ketika NODE_ENV=production");
  }

  if (masalah.length > 0) throw new KonfigurasiError(masalah);

  return Object.freeze({
    lingkungan,
    port,
    versi,
    namaAplikasi,
    logLevel,
    databaseUrl: databaseUrl === "" ? "file:./data/dev.db" : databaseUrl,
    corsOrigin,
  });
};

/**
 * Konfigurasi proses dibaca sekali pada pemakaian pertama, bukan saat modul
 * dimuat. Pemuatan malas membuat skrip preflight dapat menangkap KonfigurasiError
 * dan menampilkan daftar masalah, sedangkan proses server tetap berhenti sebelum
 * membuka port ketika konfigurasinya salah.
 */
let tersimpan: Konfigurasi | undefined;

export const ambilKonfigurasi = (): Konfigurasi => {
  tersimpan ??= bacaKonfigurasi(process.env);
  return tersimpan;
};
