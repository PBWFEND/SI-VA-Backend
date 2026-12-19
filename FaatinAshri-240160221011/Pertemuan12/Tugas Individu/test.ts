
import assert from "node:assert/strict";

const BASE_URL = "http://localhost:3012";
const judulUnik = `Buku Uji ${Date.now()}`;
const dataBuku = {
  judul: judulUnik,
  penulis: "Pengujian Ketahanan",
  stok: 5,
};

async function request(
  path: string,
  options: RequestInit = {},
) {
  const response = await fetch(`${BASE_URL}${path}`, options);
  const requestId = response.headers.get("X-Request-Id");

  assert.ok(requestId, "Header X-Request-Id harus tersedia");

  const body = await response.json();
  return { response, body, requestId };
}

async function jalankanTes() {
  console.log("=== PENGUJIAN KETAHANAN API ===");

  // 1. Health check
  {
    const { response, body } = await request("/health");
    assert.equal(response.status, 200);
    assert.equal(body.data.status, "up");
    console.log("[LULUS] Health check - 200");
  }

  // 2. Daftar buku
  {
    const { response, body } = await request("/api/buku");
    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    console.log("[LULUS] Daftar buku - 200");
  }

  // 3. Tambah buku
  let idBuku: number;

  {
    const { response, body } = await request("/api/buku", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dataBuku),
    });

    assert.equal(response.status, 201);
    assert.equal(body.success, true);
    idBuku = body.data.id;
    console.log("[LULUS] Tambah buku - 201");
  }

  // 4. Detail buku
  {
    const { response, body } = await request(`/api/buku/${idBuku}`);
    assert.equal(response.status, 200);
    assert.equal(body.data.id, idBuku);
    console.log("[LULUS] Detail buku - 200");
  }

  // 5. Stok negatif
  {
    const { response, body } = await request("/api/buku", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        judul: "Buku Stok Negatif",
        penulis: "Pengujian",
        stok: -5,
      }),
    });

    assert.equal(response.status, 400);
    assert.equal(body.code, "VALIDATION_ERROR");
    console.log("[LULUS] Validasi stok negatif - 400");
  }

  // 6. Buku tidak ditemukan
  {
    const { response, body } = await request("/api/buku/999999");
    assert.equal(response.status, 404);
    assert.equal(body.code, "NOT_FOUND");
    console.log("[LULUS] Buku tidak ditemukan - 404");
  }

  // 7. Data duplikat
  {
    const { response, body } = await request("/api/buku", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dataBuku),
    });

    assert.equal(response.status, 409);
    assert.equal(body.code, "CONFLICT");
    console.log("[LULUS] Data duplikat - 409");
  }

  // 8. JSON tidak valid
  {
    const { response, body } = await request("/api/buku", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: '{"judul":',
    });

    assert.equal(response.status, 400);
    assert.equal(body.code, "VALIDATION_ERROR");
    console.log("[LULUS] JSON tidak valid - 400");
  }

  console.log("=== SEMUA PENGUJIAN SELESAI ===");
}

jalankanTes().catch((error) => {
  console.error("[GAGAL]", error);
  process.exitCode = 1;
});
