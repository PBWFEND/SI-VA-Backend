/**
 * ============================================================
 * Latihan Individu Pertemuan 2 — ES6+ & Async (SOLUSI LENGKAP)
 * ============================================================
 * Nama  : Eka Barreeq Ibrahim
 * NIM   : 240160221010
 * Kelas : SI-VA
 *
 * Pastikan file modul-02.js berada di folder yang sama.
 * Jalankan:
 *   node latihan-p2.js
 */

const { formatRupiah, hitungDiskon } = require("./modul-02");

// ---------- Data ----------
const transaksi = [
  { id: 1, nama: "Kopi Hitam", harga: 15000, jumlah: 2 },
  { id: 2, nama: "Roti Bakar", harga: 12000, jumlah: 3 },
  { id: 3, nama: "Air Mineral", harga: 5000, jumlah: 10 },
];

// =========================================================
// LATIHAN 1 — Destructuring + template literal
// =========================================================
const [{ nama: namaPertama, harga: hargaPertama }] = transaksi;
console.log("=== LATIHAN 1 ===");
console.log(`Item pertama: ${namaPertama} (${formatRupiah(hargaPertama)})`);

// =========================================================
// LATIHAN 2 — map + reduce
// =========================================================
const subtotal = transaksi.map((item) => item.harga * item.jumlah);
const totalStruk = subtotal.reduce((acc, nilai) => acc + nilai, 0);
console.log("\n=== LATIHAN 2 ===");
console.log("Subtotal per item:", subtotal.map(formatRupiah));
console.log("Total struk:", formatRupiah(totalStruk));

// =========================================================
// LATIHAN 3 — filter + spread
// =========================================================
const itemMahal = transaksi.filter((item) => item.harga > 10000);
const namaItemMahal = [...itemMahal.map((item) => item.nama)];
console.log("\n=== LATIHAN 3 ===");
console.log("Item harga > Rp10.000:", namaItemMahal);

// =========================================================
// LATIHAN 4 — Promise + async/await
// =========================================================
function prosesPembayaran(total, delayMs = 200) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const hargaAkhir = total > 100000 ? hitungDiskon(total, 10) : total;
      const diskon = total - hargaAkhir;
      resolve({
        status: "lunas",
        total,
        diskon,
        kembali: total - diskon,
      });
    }, delayMs);
  });
}

// =========================================================
// LATIHAN 5 — Promise.all
// =========================================================
const tunda = (ms, nilai) =>
  new Promise((resolve) => setTimeout(() => resolve(nilai), ms));

async function jalankanAsync() {
  console.log("\n=== LATIHAN 4 ===");
  const hasilBayar = await prosesPembayaran(totalStruk, 200);
  console.log("Hasil pembayaran:", {
    status: hasilBayar.status,
    total: formatRupiah(hasilBayar.total),
    diskon: formatRupiah(hasilBayar.diskon),
    bayarAkhir: formatRupiah(hasilBayar.kembali),
  });

  console.log("\n=== LATIHAN 5 ===");
  const mulai = Date.now();
  const [cabang1, cabang2, cabang3] = await Promise.all([
    tunda(200, 50),
    tunda(300, 80),
    tunda(100, 70),
  ]);
  const durasi = Date.now() - mulai;
  const totalPenjualan = cabang1 + cabang2 + cabang3;
  console.log(`Penjualan cabang: ${cabang1}, ${cabang2}, ${cabang3}`);
  console.log(`Total penjualan : ${totalPenjualan}`);
  console.log(`Waktu eksekusi  : ${durasi} ms (paralel, bukan ±600 ms)`);

  // =========================================================
  // LATIHAN 6 — BONUS: mini formatter struk
  // =========================================================
  console.log("\n=== LATIHAN 6 (STRUK) ===");
  const barisStruk = transaksi.map(
    ({ nama, harga, jumlah }, idx) =>
      `${idx + 1}. ${nama.padEnd(20)} x${jumlah}  ${formatRupiah(harga * jumlah)}`
  );
  console.log(barisStruk.join("\n"));
  console.log("-".repeat(40));
  console.log(`${"TOTAL".padEnd(26)} ${formatRupiah(totalStruk)}`);
}

jalankanAsync();