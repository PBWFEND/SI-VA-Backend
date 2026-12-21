
/**
 * Pengujian Latihan Individu Pertemuan 12
 * Project: Baloh Kopi Adhikari
 */

export {};
const BASE_URL = "http://localhost:3012";

async function pengujian() {
  // 1. Pengujian GET buku/menu berdasarkan ID
  console.log("\n1. PENGUJIAN GET BUKU/MENU");

  const berhasil = await fetch(`${BASE_URL}/api/buku/1`);

  console.log("Status:", berhasil.status);
  console.log("Hasil:", await berhasil.json());

  const tidakDitemukan = await fetch(
    `${BASE_URL}/api/buku/999999`
  );

  console.log("Status ID tidak ditemukan:", tidakDitemukan.status);
  console.log("Hasil:", await tidakDitemukan.json());

  // 2. Pengujian error FORBIDDEN
  console.log("\n2. PENGUJIAN ERROR FORBIDDEN");

  const forbidden = await fetch(
    `${BASE_URL}/api/terlarang`
  );

  console.log("Status:", forbidden.status);
  console.log("Hasil:", await forbidden.json());

  // 3. Pengujian X-Request-Id
  console.log("\n3. PENGUJIAN REQUEST ID");

  const requestId = await fetch(`${BASE_URL}/`);

  console.log(
    "X-Request-Id:",
    requestId.headers.get("X-Request-Id")
  );

  console.log("Status:", requestId.status);
  console.log("Hasil:", await requestId.json());

  // 4. Pengujian redaction password
  console.log("\n4. PENGUJIAN REDACTION PASSWORD");

  const redaction = await fetch(
    `${BASE_URL}/api/uji-log`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        username: "admin",
        password: "rahasia123",
      }),
    }
  );

  console.log("Status:", redaction.status);
  console.log("Hasil:", await redaction.json());

  // 5. Pengujian validasi data
  console.log("\n5. PENGUJIAN VALIDASI DATA");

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

  // 6. Pengujian endpoint yang tidak tersedia
  console.log("\n6. PENGUJIAN ENDPOINT TIDAK DITEMUKAN");

  const endpointTidakAda = await fetch(
    `${BASE_URL}/endpoint-salah`
  );

  console.log("Status:", endpointTidakAda.status);
  console.log("Hasil:", await endpointTidakAda.json());

  console.log("\nPENGUJIAN P12 SELESAI");
}

pengujian().catch((error) => {
  console.error("Pengujian gagal:", error);
});
