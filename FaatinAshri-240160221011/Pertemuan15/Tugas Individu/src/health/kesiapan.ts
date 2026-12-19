/**
 * Pertemuan 15 — Ringkasan kesiapan aplikasi.
 * Tujuan: membedakan liveness (proses hidup) dan readiness (siap menerima trafik),
 *         lalu menyusun data yang dibaca platform deployment.
 * Cara menjalankan: dipanggil route /health dan /ready.
 * Contoh pengujian: susunKesiapan mengembalikan status siap pada konfigurasi valid.
 */

import type { Konfigurasi } from "../config/env.ts";
import type { Lingkungan } from "../config/jenis.ts";

/** Data yang dikirim ke platform deployment melalui endpoint kesehatan. */
export type Kesiapan = {
  status: "siap" | "belum";
  uptimeDetik: number;
  versi: string;
  lingkungan: Lingkungan;
  pemeriksaan: {
    konfigurasi: boolean;
    penyimpanan: boolean;
  };
};

/**
 * Uptime dihitung dari waktu mulai proses. Nilai dibulatkan ke bawah agar
 * hasilnya berupa detik penuh dan mudah dibandingkan pada dashboard.
 */
export const hitungUptime = (mulaiPada: number, sekarang: number): number =>
  Math.max(0, Math.floor((sekarang - mulaiPada) / 1000));

/**
 * Kesiapan menyatukan pemeriksaan yang menentukan apakah instance boleh menerima
 * trafik. Pemeriksaan penyimpanan pada contoh ini selalu benar karena data berada
 * di memori; pada aplikasi dengan database, bagian itu diganti dengan ping koneksi.
 */
export const susunKesiapan = (
  konfigurasi: Konfigurasi,
  mulaiPada: number,
  sekarang: number = Date.now(),
): Kesiapan => {
  const pemeriksaan = {
    konfigurasi: konfigurasi.port > 0 && konfigurasi.versi !== "",
    penyimpanan: true,
  };
  const siap = Object.values(pemeriksaan).every(Boolean);

  return {
    status: siap ? "siap" : "belum",
    uptimeDetik: hitungUptime(mulaiPada, sekarang),
    versi: konfigurasi.versi,
    lingkungan: konfigurasi.lingkungan,
    pemeriksaan,
  };
};
