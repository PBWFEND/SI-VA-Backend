/**
 * Pertemuan 15 — Jenis dasar konfigurasi.
 * Tujuan: memisahkan tipe lingkungan dan tingkat log agar modul konfigurasi,
 *         kesiapan, dan server memakai istilah yang sama.
 * Cara menjalankan: diimpor oleh env.ts dan kesiapan.ts.
 * Contoh pengujian: dipakai sebagai tipe pada test unit konfigurasi.
 */

/** Lingkungan yang dikenali aplikasi. */
export type Lingkungan = "development" | "test" | "production";

/** Tingkat log yang didukung aplikasi. */
export type TingkatLog = "debug" | "info" | "warn" | "error";  