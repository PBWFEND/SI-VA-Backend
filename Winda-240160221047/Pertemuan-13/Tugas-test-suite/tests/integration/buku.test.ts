import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import app from "../../src/app.ts";

let baseUrl = "";
let server: ReturnType<typeof app.listen>;

before(async () => {
  server = app.listen(0, "127.0.0.1");

  await new Promise<void>((resolve) => {
    server.once("listening", resolve);
  });

  const address = server.address();

  if (address && typeof address !== "string") {
    baseUrl = `http://127.0.0.1:${address.port}`;
  }
});

after(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => {
      if (error) reject(error);
      else resolve();
    });
  });
});

// GET /api/buku

test("GET buku - berhasil menampilkan daftar buku", async () => {
  const response = await fetch(`${baseUrl}/api/buku`);
  const result = await response.json();

  assert.equal(response.status, 200);
  assert.equal(result.success, true);
  assert.ok(Array.isArray(result.data));
});

test("GET buku - minStok bukan angka", async () => {
  const response = await fetch(`${baseUrl}/api/buku?minStok=abc`);
  const result = await response.json();

  assert.equal(response.status, 400);
  assert.equal(result.code, "VALIDATION_ERROR");
});

test("GET buku - judul berupa array", async () => {
  const response = await fetch(
    `${baseUrl}/api/buku?judul=Bumi&judul=Pelangi`
  );
  const result = await response.json();

  assert.equal(response.status, 400);
  assert.equal(result.code, "VALIDATION_ERROR");
});

// GET /api/buku/:id

test("GET detail - berhasil menemukan buku", async () => {
  const response = await fetch(`${baseUrl}/api/buku/1`);
  const result = await response.json();

  assert.equal(response.status, 200);
  assert.equal(result.data.judul, "Laskar Pelangi");
});

test("GET detail - ID bukan angka", async () => {
  const response = await fetch(`${baseUrl}/api/buku/abc`);
  const result = await response.json();

  assert.equal(response.status, 400);
  assert.equal(result.code, "VALIDATION_ERROR");
});

test("GET detail - buku tidak ditemukan", async () => {
  const response = await fetch(`${baseUrl}/api/buku/999`);
  const result = await response.json();

  assert.equal(response.status, 404);
  assert.equal(result.code, "NOT_FOUND");
});

// POST /api/buku

test("POST buku - berhasil menambahkan buku", async () => {
  const response = await fetch(`${baseUrl}/api/buku`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      judul: "Negeri 5 Menara",
      penulis: "Ahmad Fuadi",
      tahun: 2009,
      stok: 5
    })
  });

  const result = await response.json();

  assert.equal(response.status, 201);
  assert.equal(result.success, true);
  assert.equal(result.data.judul, "Negeri 5 Menara");
});

test("POST buku - judul kosong", async () => {
  const response = await fetch(`${baseUrl}/api/buku`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      judul: "",
      penulis: "Ahmad Fuadi",
      tahun: 2009,
      stok: 5
    })
  });

  const result = await response.json();

  assert.equal(response.status, 400);
  assert.equal(result.code, "VALIDATION_ERROR");
});


test("POST buku - stok negatif", async () => {
  const response = await fetch(`${baseUrl}/api/buku`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      judul: "Buku Contoh",
      penulis: "Penulis Contoh",
      tahun: 2020,
      stok: -5
    })
  });

  const result = await response.json();

  assert.equal(response.status, 400);
  assert.equal(result.code, "VALIDATION_ERROR");
});

// Response Contract Test

test("Response contract - format respons error sesuai ketentuan", async () => {
  const response = await fetch(`${baseUrl}/api/buku/abc`);
  const result = await response.json();

  assert.equal(response.status, 400);
  assert.equal(result.success, false);
  assert.equal(result.code, "VALIDATION_ERROR");
  assert.equal(typeof result.message, "string");
  assert.ok(result.details);
  assert.equal(typeof result.requestId, "string");
  assert.equal(
    response.headers.get("X-Request-Id"),
    result.requestId
  );
});
