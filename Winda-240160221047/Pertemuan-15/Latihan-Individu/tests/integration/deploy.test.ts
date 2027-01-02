import test from "node:test";
import assert from "node:assert/strict";
import {
  buatServerTes,
  postJson,
  pastikanObject,
} from "../helpers.ts";

test("GET /health mengembalikan status sehat", async () => {
  const server = await buatServerTes();

  try {
    const response = await fetch(`${server.baseUrl}/health`);
    const data = pastikanObject(await response.json());

    assert.equal(response.status, 200);
    assert.equal(data.status, "ok");
    assert.equal(typeof data.timestamp, "string");
    assert.ok(response.headers.get("x-request-id"));
  } finally {
    await server.tutup();
  }
});

test("GET /ready mengembalikan status kesiapan server", async () => {
  const server = await buatServerTes();

  try {
    const response = await fetch(`${server.baseUrl}/ready`);
    const data = pastikanObject(await response.json());

    assert.equal(response.status, 200);
    assert.equal(data.status, "ready");
    assert.ok(data.checks);
  } finally {
    await server.tutup();
  }
});

test("GET /api/buku mengembalikan daftar buku", async () => {
  const server = await buatServerTes();

  try {
    const response = await fetch(`${server.baseUrl}/api/buku`);
    const data = pastikanObject(await response.json());

    assert.equal(response.status, 200);
    assert.equal(data.success, true);
    assert.ok(Array.isArray(data.data));
  } finally {
    await server.tutup();
  }
});

test("POST /api/buku berhasil menambahkan buku", async () => {
  const server = await buatServerTes();

  try {
    const response = await postJson(`${server.baseUrl}/api/buku`, {
      judul: "Buku Pengujian",
      penulis: "Penulis Tes",
      tahun: 2025,
      stok: 10,
    });

    const data = pastikanObject(await response.json());

    assert.equal(response.status, 201);
    assert.equal(data.success, true);

    const buku = pastikanObject(data.data);
    assert.equal(buku.judul, "Buku Pengujian");
  } finally {
    await server.tutup();
  }
});

test("GET detail buku berhasil menemukan buku", async () => {
  const server = await buatServerTes();

  try {
    await postJson(`${server.baseUrl}/api/buku`, {
      judul: "Buku Detail",
      penulis: "Penulis Tes",
      tahun: 2025,
      stok: 5,
    });

    const response = await fetch(`${server.baseUrl}/api/buku/1`);
    const data = pastikanObject(await response.json());

    assert.equal(response.status, 200);
    assert.equal(data.success, true);
  } finally {
    await server.tutup();
  }
});

test("GET buku mendukung filter judul", async () => {
  const server = await buatServerTes();

  try {
    await postJson(`${server.baseUrl}/api/buku`, {
      judul: "Pemrograman TypeScript",
      penulis: "Andi",
      tahun: 2025,
      stok: 5,
    });

    const response = await fetch(
      `${server.baseUrl}/api/buku?judul=TypeScript`,
    );

    const data = pastikanObject(await response.json());

    assert.equal(response.status, 200);
    assert.equal(data.success, true);
    assert.equal(
      (data.data as unknown[]).length,
      1,
    );
  } finally {
    await server.tutup();
  }
});

test("GET ID tidak valid menghasilkan 400", async () => {
  const server = await buatServerTes();

  try {
    const response = await fetch(`${server.baseUrl}/api/buku/abc`);
    const data = pastikanObject(await response.json());

    assert.equal(response.status, 400);
    assert.equal(data.code, "VALIDATION_ERROR");
  } finally {
    await server.tutup();
  }
});

test("GET buku yang tidak ditemukan menghasilkan 404", async () => {
  const server = await buatServerTes();

  try {
    const response = await fetch(`${server.baseUrl}/api/buku/999`);
    const data = pastikanObject(await response.json());

    assert.equal(response.status, 404);
    assert.equal(data.code, "NOT_FOUND");
  } finally {
    await server.tutup();
  }
});

test("POST buku duplikat menghasilkan 409", async () => {
  const server = await buatServerTes();

  try {
    const buku = {
      judul: "Buku Duplikat",
      penulis: "Penulis Tes",
      tahun: 2025,
      stok: 5,
    };

    await postJson(`${server.baseUrl}/api/buku`, buku);

    const response = await postJson(
      `${server.baseUrl}/api/buku`,
      buku,
    );

    const data = pastikanObject(await response.json());

    assert.equal(response.status, 409);
    assert.equal(data.code, "CONFLICT");
  } finally {
    await server.tutup();
  }
});

test("POST data tidak valid menghasilkan 400", async () => {
  const server = await buatServerTes();

  try {
    const response = await postJson(`${server.baseUrl}/api/buku`, {
      judul: "",
      penulis: "Penulis Tes",
      tahun: 2025,
      stok: 5,
    });

    const data = pastikanObject(await response.json());

    assert.equal(response.status, 400);
    assert.equal(data.code, "VALIDATION_ERROR");
  } finally {
    await server.tutup();
  }
});

test("POST JSON rusak menghasilkan 400", async () => {
  const server = await buatServerTes();

  try {
    const response = await fetch(`${server.baseUrl}/api/buku`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: "{json-rusak",
    });

    const data = pastikanObject(await response.json());

    assert.equal(response.status, 400);
    assert.equal(data.code, "VALIDATION_ERROR");
  } finally {
    await server.tutup();
  }
});

test("Endpoint yang tidak dikenal menghasilkan 404", async () => {
  const server = await buatServerTes();

  try {
    const response = await fetch(`${server.baseUrl}/endpoint-tidak-ada`);
    const data = pastikanObject(await response.json());

    assert.equal(response.status, 404);
    assert.equal(data.code, "NOT_FOUND");
  } finally {
    await server.tutup();
  }
});