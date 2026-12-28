/**
 * ============================================================
 * Pertemuan 2 — Refactor Kode Warisan (Sebelum vs Sesudah)
 * ============================================================
 * Nama  : Eka Barreeq Ibrahim
 * NIM   : 240160221010
 * Kelas : SI-VA
 *
 * Fitur ES6+ yang diterapkan pada versi sesudah:
 * 1. const (mengganti var)
 * 2. Arrow function
 * 3. Template literal
 * 4. Destructuring parameter + default value
 * 5. Array methods: filter & reduce
 */

const daftarPesanan = [
  { nama: "Nasi Goreng Kampus", harga: 15000, jumlah: 2 },
  { nama: "Es Teh Manis", harga: 5000, jumlah: 3 },
  { nama: "Kerupuk", harga: 2000, jumlah: 0 },
];

// ---------- SEBELUM (ES5) ----------
function buatRingkasanLama(list) {
  var aktif = [];
  for (var i = 0; i < list.length; i++) {
    if (list[i].jumlah > 0) {
      aktif.push(list[i]);
    }
  }
  var total = aktif.reduce(function (acc, item) {
    return acc + item.harga * item.jumlah;
  }, 0);
  return "Total pesanan (" + aktif.length + " item): Rp" + total;
}

// ---------- SESUDAH (ES6+) ----------
const buatRingkasanBaru = (list = []) => {
  const aktif = list.filter(({ jumlah = 0 }) => jumlah > 0);
  const total = aktif.reduce((acc, { harga = 0, jumlah = 0 }) => acc + harga * jumlah, 0);
  return `Total pesanan (${aktif.length} item): Rp${total.toLocaleString("id-ID")}`;
};

console.log("=== HASIL REFACTOR ===");
console.log("Sebelum :", buatRingkasanLama(daftarPesanan));
console.log("Sesudah :", buatRingkasanBaru(daftarPesanan));