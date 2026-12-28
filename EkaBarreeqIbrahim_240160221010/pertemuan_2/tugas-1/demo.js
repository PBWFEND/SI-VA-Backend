/**
 * ============================================================
 * Pertemuan 2 — Demo Script (Service + Promise.all + try/catch)
 * ============================================================
 * Nama  : Eka Barreeq Ibrahim
 * NIM   : 240160221010
 * Kelas : SI-VA
 *
 * Jalankan:
 *   node demo.js
 */

const menuService = require("./service");

async function main() {
  try {
    // 1. findAll()
    console.log("=== 1. DAFTAR MENU AWAL ===");
    const awal = await menuService.findAll();
    console.log(`Total: ${awal.length} menu`, awal.map((m) => m.nama));

    // 2. create()
    console.log("\n=== 2. TAMBAH MENU BARU ===");
    const baru = await menuService.create({
      nama: "Ayam Geprek",
      kategori: "makanan",
      harga: 16000,
      stok: 15,
    });
    console.log("Berhasil ditambah:", baru);

    // 3. update()
    console.log("\n=== 3. UPDATE STOK MENU ID 3 ===");
    const diubah = await menuService.update(3, { stok: 12 });
    console.log("Setelah update:", diubah);

    // 4. Promise.all() — 2 kueri paralel
    console.log("\n=== 4. STATISTIK PARALEL (Promise.all) ===");
    const mulai = Date.now();
    const [semuaMenu, menuSatu] = await Promise.all([
      menuService.findAll(),
      menuService.findById(1),
    ]);
    const durasi = Date.now() - mulai;
    const stokHabis = semuaMenu.filter((m) => m.stok === 0).length;
    console.log(`Total menu: ${semuaMenu.length}, Stok habis: ${stokHabis}`);
    console.log(`Detail ID 1: ${menuSatu?.nama} (Rp${menuSatu?.harga})`);
    console.log(`Waktu eksekusi paralel: ${durasi} ms`);

    // 5. delete()
    console.log("\n=== 5. HAPUS MENU ID 2 ===");
    const terhapus = await menuService.delete(2);
    console.log("Menu terhapus:", terhapus?.nama);

    // 6. Kasus gagal: ID tidak ditemukan → null & try/catch
    console.log("\n=== 6. UJI KASUS ID TIDAK DITEMUKAN (99) ===");
    const tidakAda = await menuService.findById(99);
    if (!tidakAda) {
      throw new Error("Menu dengan id 99 tidak ditemukan (null)");
    }
  } catch (err) {
    console.log("Error tertangkap dengan aman:", err.message);
  }
}

main();