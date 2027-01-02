import test from "node:test";
import assert from "node:assert/strict";
import { buatServerTes } from "../helpers.ts";

test("GET /health mengembalikan status dan response yang benar", async () => {
  const server = await buatServerTes();

  try {
    const response = await fetch(`${server.baseUrl}/health`);
    const data = await response.json() as Record<string, unknown>;

    assert.equal(response.status, 200);
    assert.equal(data.success, true);
    assert.equal(typeof data.message, "string");
    assert.equal(typeof data.requestId, "string");
  } finally {
    await server.tutup();
  }
});

test("GET /api/buku mengembalikan daftar buku", async () => {
  const server = await buatServerTes();

  try {
    const response = await fetch(`${server.baseUrl}/api/buku`);
    const data = await response.json() as Record<string, unknown>;

    assert.equal(response.status, 200);
    assert.equal(data.success, true);
    assert.ok(Array.isArray(data.data));
    assert.equal(typeof data.requestId, "string");
  } finally {
    await server.tutup();
  }
});

test("GET /api/buku/:id mengembalikan detail buku", async () => {
  const server = await buatServerTes();

  try {
    const response = await fetch(`${server.baseUrl}/api/buku/1`);
    const data = await response.json() as Record<string, unknown>;

    assert.equal(response.status, 200);
    assert.equal(data.success, true);
    assert.ok(data.data);
    assert.equal(typeof data.requestId, "string");
  } finally {
    await server.tutup();
  }
});

test("GET /api/buku/:id mengembalikan 404 jika buku tidak ditemukan", async () => {
  const server = await buatServerTes();

  try {
    const response = await fetch(`${server.baseUrl}/api/buku/999`);
    const data = await response.json() as Record<string, unknown>;

    assert.equal(response.status, 404);
    assert.equal(data.success, false);
    assert.equal(data.code, "NOT_FOUND");
    assert.equal(typeof data.requestId, "string");
  } finally {
    await server.tutup();
  }
});

test("POST /api/buku dapat menambahkan buku baru", async () => {
  const server = await buatServerTes();

  try {
    const response = await fetch(`${server.baseUrl}/api/buku`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        judul: "Buku Integrasi",
        penulis: "Penulis Pengujian",
        tahun: 2024,
        stok: 5,
      }),
    });

    const data = await response.json() as Record<string, unknown>;

    assert.equal(response.status, 201);
    assert.equal(data.success, true);
    assert.ok(data.data);
    assert.equal(typeof data.requestId, "string");
  } finally {
    await server.tutup();
  }
});

test("POST /api/buku menolak data yang tidak valid", async () => {
  const server = await buatServerTes();

  try {
    const response = await fetch(`${server.baseUrl}/api/buku`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        judul: "",
        penulis: "Penulis Pengujian",
        tahun: 2024,
        stok: 5,
      }),
    });

    const data = await response.json() as Record<string, unknown>;

    assert.equal(response.status, 400);
    assert.equal(data.success, false);
    assert.equal(data.code, "VALIDATION_ERROR");
    assert.equal(typeof data.requestId, "string");
  } finally {
    await server.tutup();
  }
});
