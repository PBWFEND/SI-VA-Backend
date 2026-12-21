
/**
 * Pengujian Latihan Individu Pertemuan 11
 */

export {};
const BASE_URL = "http://localhost:3011";

async function pengujian() {
  // Pengujian validasi nama terlalu pendek
  console.log("\n1. PENGUJIAN VALIDASI NAMA");

  const validasi = await fetch(`${BASE_URL}/menu`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      nama: "AB",
      kategori: "Kopi",
      harga: 15000,
      stok: 10,
      tersedia: true,
    }),
  });

  console.log("Status:", validasi.status);
  console.log("Hasil:", await validasi.json());

  // Pengujian CORS origin tidak terdaftar
  console.log("\n2. PENGUJIAN CORS");

  const corsTest = await fetch(`${BASE_URL}/`, {
    headers: {
      Origin: "http://localhost:9999",
    },
  });

  console.log("Status:", corsTest.status);
  console.log(
    "Access-Control-Allow-Origin:",
    corsTest.headers.get("access-control-allow-origin")
  );

  // Pengujian rate limiting
  console.log("\n3. PENGUJIAN RATE LIMITING");

  for (let i = 1; i <= 4; i++) {
    const response = await fetch(`${BASE_URL}/menu`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        nama: `Menu Uji ${i}`,
        kategori: "Kopi",
        harga: 15000,
        stok: 10,
        tersedia: true,
      }),
    });

    console.log(`Percobaan ${i}: HTTP ${response.status}`);
    console.log(await response.json());
  }

  console.log("\nPENGUJIAN SELESAI");
}

pengujian().catch((error) => {
  console.error("Pengujian gagal:", error);
});
