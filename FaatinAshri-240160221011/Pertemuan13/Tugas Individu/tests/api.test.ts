
import { after, before, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { createServer, type Server } from "node:http";
import { app } from "../app.ts";
import { prisma } from "../client.ts";

let server: Server;
let baseUrl: string;
let bukuId: number;

const judulUnik = `Buku Pengujian ${Date.now()}`;

before(async () => {
  server = createServer(app);

  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", resolve);
  });

  const alamat = server.address();
  assert.ok(alamat && typeof alamat !== "string");
  baseUrl = `http://127.0.0.1:${alamat.port}`;
});

after(async () => {
  await prisma.$disconnect();

  await new Promise<void>((resolve, reject) => {
    server.close((error) => {
      if (error) reject(error);
      else resolve();
    });
  });
});

// GET /api/buku — daftar buku
test("GET /api/buku - berhasil menampilkan daftar buku", async () => {
  const response = await fetch(`${baseUrl}/api/buku`);

  assert.equal(response.status, 200);

  const body = await response.json() as {
    success: boolean;
    data: unknown[];
  };

  assert.equal(body.success, true);
  assert.ok(Array.isArray(body.data));
});

test("GET /api/buku - menolak minStok yang bukan angka", async () => {
  const response = await fetch(`${baseUrl}/api/buku?minStok=abc`);

  assert.equal(response.status, 400);

  const body = await response.json() as {
    success: boolean;
    code: string;
  };

  assert.equal(body.success, false);
  assert.equal(body.code, "VALIDATION_ERROR");
});

test("GET /api/buku - menolak judul berupa query ganda", async () => {
  const response = await fetch(
    `${baseUrl}/api/buku?judul=Pemrograman&judul=BasisData`
  );

  assert.equal(response.status, 400);

  const body = await response.json() as {
    success: boolean;
    code: string;
  };

  assert.equal(body.success, false);
  assert.equal(body.code, "VALIDATION_ERROR");
});

// POST /api/buku — menambahkan buku
test("POST /api/buku - berhasil menambahkan buku", async () => {
  const response = await fetch(`${baseUrl}/api/buku`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      judul: judulUnik,
      penulis: "Penulis Pengujian",
      stok: 5
    })
  });

  assert.equal(response.status, 201);

  const body = await response.json() as {
    success: boolean;
    data: { id: number; judul: string };
  };

  assert.equal(body.success, true);
  assert.equal(body.data.judul, judulUnik);
  bukuId = body.data.id;
});

test("POST /api/buku - menolak judul kosong", async () => {
  const response = await fetch(`${baseUrl}/api/buku`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      judul: "",
      penulis: "Penulis Pengujian",
      stok: 5
    })
  });

  assert.equal(response.status, 400);

  const body = await response.json() as {
    success: boolean;
    code: string;
  };

  assert.equal(body.success, false);
  assert.equal(body.code, "VALIDATION_ERROR");
});

test("POST /api/buku - menolak stok negatif", async () => {
  const response = await fetch(`${baseUrl}/api/buku`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      judul: "Buku Stok Negatif",
      penulis: "Penulis Pengujian",
      stok: -1
    })
  });

  assert.equal(response.status, 400);

  const body = await response.json() as {
    success: boolean;
    code: string;
  };

  assert.equal(body.success, false);
  assert.equal(body.code, "VALIDATION_ERROR");
});

// GET /api/buku/:id — detail buku
test("GET /api/buku/:id - berhasil menampilkan detail buku", async () => {
  assert.ok(bukuId > 0);

  const response = await fetch(`${baseUrl}/api/buku/${bukuId}`);

  assert.equal(response.status, 200);

  const body = await response.json() as {
    success: boolean;
    data: { id: number; judul: string };
  };

  assert.equal(body.success, true);
  assert.equal(body.data.id, bukuId);
  assert.equal(body.data.judul, judulUnik);
});

test("GET /api/buku/:id - menolak ID bukan angka", async () => {
  const response = await fetch(`${baseUrl}/api/buku/abc`);

  assert.equal(response.status, 400);

  const body = await response.json() as {
    success: boolean;
    code: string;
  };

  assert.equal(body.success, false);
  assert.equal(body.code, "VALIDATION_ERROR");
});

test("GET /api/buku/:id - menghasilkan 404 jika buku tidak ditemukan", async () => {
  const response = await fetch(`${baseUrl}/api/buku/999999999`);

  assert.equal(response.status, 404);

  const body = await response.json() as {
    success: boolean;
    code: string;
  };

  assert.equal(body.success, false);
  assert.equal(body.code, "NOT_FOUND");
});

// Kontrak response error
test("Response error - memiliki code dan requestId", async () => {
  const response = await fetch(`${baseUrl}/api/buku/abc`);

  const body = await response.json() as {
    success: boolean;
    code: string;
    message: string;
    requestId: string;
  };

  assert.equal(body.success, false);
  assert.equal(body.code, "VALIDATION_ERROR");
  assert.equal(typeof body.message, "string");
  assert.equal(typeof body.requestId, "string");
  assert.ok(body.requestId.length > 0);
});

// Repeatability — request yang sama memberikan hasil yang konsisten
test("Repeatability - hasil daftar buku konsisten", async () => {
  const pertama = await fetch(`${baseUrl}/api/buku`);
  const kedua = await fetch(`${baseUrl}/api/buku`);

  assert.equal(pertama.status, kedua.status);

  const bodyPertama = await pertama.json() as {
    success: boolean;
    data: unknown[];
  };

  const bodyKedua = await kedua.json() as {
    success: boolean;
    data: unknown[];
  };

  assert.deepEqual(bodyPertama, bodyKedua);
});
