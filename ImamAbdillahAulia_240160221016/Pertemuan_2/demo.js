/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

import { ambilSemuaAlat, cariAlatSiapPinjam, totalUnitTersedia } from "./service.js";

const jalankan = async () => {
  const semua = await ambilSemuaAlat();
  const siap = await cariAlatSiapPinjam();
  const totalUnit = await totalUnitTersedia();
  console.log("Jumlah jenis alat:", semua.length);
  console.log("Siap dipinjam:", siap.map((a) => a.kode));
  console.log("Total unit tersedia:", totalUnit);
};

jalankan();
