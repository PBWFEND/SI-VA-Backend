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
    const tambah = await postJson(`${server.baseUrl}/api/buku`, {
      judul: "Buku Detail",
      penulis: "Penulis Tes",
      tahun: 2025,
      stok: 5,
    });

    const hasilTambah = pastikanObject(await tambah.json());
    const buku = pastikanObject(hasilTambah.data);

    const response = await fetch(
      `${server.baseUrl}/api/buku/${buku.id}`,
    );

    const data = pastikanObject(await response.json());

    assert.equal(response.status, 200);
    assert.equal(data.success, true);

    const detail = pastikanObject(data.data);
    assert.equal(detail.judul, "Buku Detail");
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
test("PATCH /api/buku berhasil mengubah data buku", async () => {
  const server = await buatServerTes();

  try {
    const tambah = await postJson(`${server.baseUrl}/api/buku`, {
      judul: "Buku Sebelum Diubah",
      penulis: "Penulis Tes",
      tahun: 2025,
      stok: 5,
    });

    const hasilTambah = pastikanObject(await tambah.json());
    const buku = pastikanObject(hasilTambah.data);

    const response = await fetch(
      `${server.baseUrl}/api/buku/${buku.id}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          judul: "Buku Setelah Diubah",
          stok: 15,
        }),
      },
    );

    const data = pastikanObject(await response.json());
    const hasilUbah = pastikanObject(data.data);

    assert.equal(response.status, 200);
    assert.equal(data.success, true);
    assert.equal(hasilUbah.judul, "Buku Setelah Diubah");
    assert.equal(hasilUbah.stok, 15);
  } finally {
    await server.tutup();
  }
});

test("DELETE /api/buku berhasil menghapus data buku", async () => {
  const server = await buatServerTes();

  try {
    const tambah = await postJson(`${server.baseUrl}/api/buku`, {
      judul: "Buku Untuk Dihapus",
      penulis: "Penulis Tes",
      tahun: 2025,
      stok: 5,
    });

    const hasilTambah = pastikanObject(await tambah.json());
    const buku = pastikanObject(hasilTambah.data);

    const response = await fetch(
      `${server.baseUrl}/api/buku/${buku.id}`,
      { method: "DELETE" },
    );

    const data = pastikanObject(await response.json());

    assert.equal(response.status, 200);
    assert.equal(data.success, true);

    const cekHapus = await fetch(
      `${server.baseUrl}/api/buku/${buku.id}`,
    );

    assert.equal(cekHapus.status, 404);
  } finally {
    await server.tutup();
  }
});

test("Data buku tetap tersimpan setelah server dibuat ulang", async () => {
  const serverPertama = await buatServerTes();
  let idBuku: number;

  try {
    const tambah = await postJson(`${serverPertama.baseUrl}/api/buku`, {
      judul: "Buku Uji Persistensi",
      penulis: "Penulis Tes",
      tahun: 2027,
      stok: 10,
    });

    const hasilTambah = pastikanObject(await tambah.json());
    const buku = pastikanObject(hasilTambah.data);

    idBuku = buku.id as number;
    assert.equal(tambah.status, 201);
  } finally {
    await serverPertama.tutup();
  }

  const serverKedua = await buatServerTes(false);

  try {
    const response = await fetch(
      `${serverKedua.baseUrl}/api/buku/${idBuku}`,
    );

    const data = pastikanObject(await response.json());
    const hasilBuku = pastikanObject(data.data);

    assert.equal(response.status, 200);
    assert.equal(hasilBuku.id, idBuku);
    assert.equal(hasilBuku.judul, "Buku Uji Persistensi");
  } finally {
    await serverKedua.tutup();
  }
});
