/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
 * Kelas : SI-VA
 */

import { ambilSemuaRuang, cariRuangTersedia, ringkasKapasitas } from "./service.js";

const jalankan = async () => {
  const semua = await ambilSemuaRuang();
  const tersedia = await cariRuangTersedia(35);
  const ringkasan = await ringkasKapasitas();
  console.log("Semua ruang:", semua.length);
  console.log("Tersedia >= 35 kursi:", tersedia.map((r) => r.kode));
  console.log("Ringkasan kapasitas:", ringkasan);
};

jalankan();
