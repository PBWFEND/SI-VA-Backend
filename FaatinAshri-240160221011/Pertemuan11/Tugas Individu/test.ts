
import assert from "node:assert/strict";

const BASE_URL = "http://localhost:3011";
let berhasil = 0;
let total = 0;

async function uji(nama: string, pekerjaan: () => Promise<void>) {
  total++;
  try {
    await pekerjaan();
    berhasil++;
    console.log(`PASS: ${nama}`);
  } catch (error) {
    console.error(`FAIL: ${nama}`, error);
  }
}

async function main() {
  await uji("Security header aktif", async () => {
    const response = await fetch(`${BASE_URL}/health`);
    assert.equal(response.headers.get("x-content-type-options"), "nosniff");
    assert.equal(response.headers.get("x-powered-by"), null);
  });

  await uji("Validasi query menolak input tidak valid", async () => {
    const response = await fetch(`${BASE_URL}/api/buku?minStok=abc`);
    assert.equal(response.status, 400);
  });

  await uji("CORS menerima origin terdaftar", async () => {
    const response = await fetch(`${BASE_URL}/health`, {
      headers: { Origin: "http://localhost:3000" },
    });
    assert.equal(
      response.headers.get("access-control-allow-origin"),
      "http://localhost:3000",
    );
  });

  await uji("CORS tidak memberi izin origin asing", async () => {
    const response = await fetch(`${BASE_URL}/health`, {
      headers: { Origin: "https://asing.example" },
    });
    assert.equal(response.headers.get("access-control-allow-origin"), null);
  });

  await uji("Validasi body menolak judul terlalu pendek", async () => {
    const response = await fetch(`${BASE_URL}/api/buku`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        judul: "AB",
        penulis: "Penulis Uji",
        stok: 2,
      }),
    });
    assert.equal(response.status, 400);
  });

  await uji("Batas ukuran body menolak payload terlalu besar", async () => {
    const response = await fetch(`${BASE_URL}/api/buku`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        judul: "Buku Uji",
        penulis: "Penulis Uji",
        stok: 1,
        tambahan: "A".repeat(110_000),
      }),
    });
    assert.equal(response.status, 413);
  });

  await uji("Rate limiting membatasi request POST berulang", async () => {
    const hasil = await Promise.all(
      Array.from({ length: 4 }, () =>
        fetch(`${BASE_URL}/api/buku`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            judul: "Buku Pengujian",
            penulis: "Penulis Uji",
            stok: 1,
          }),
        }),
      ),
    );

    assert.ok(
      hasil.some((response) => response.status === 429),
      "Seharusnya ada request yang mendapat status 429",
    );
  });

  console.log(`\nHasil pengujian: ${berhasil}/${total} PASS`);
  if (berhasil !== total) process.exitCode = 1;
}

main().catch((error) => {
  console.error("Pengujian gagal dijalankan:", error);
  process.exitCode = 1;
});
