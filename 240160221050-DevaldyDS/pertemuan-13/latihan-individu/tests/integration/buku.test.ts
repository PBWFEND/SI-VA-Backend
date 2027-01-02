import assert from "node:assert/strict";
import { once } from "node:events";
import type { Server } from "node:http";
import { after, before, beforeEach, describe, it } from "node:test";
import app from "../../app.js";
import { bersihkanToko } from "../../src/service/buku.service.js";

let server: Server;
let baseUrl = "";

interface HasilHttp {
  status: number;
  headers: Headers;
  body: unknown;
}

const sebagaiObjek = (value: unknown): Record<string, unknown> => {
  assert.ok(value !== null && typeof value === "object" && !Array.isArray(value));
  return value as Record<string, unknown>;
};

const cekRequestId = (res: HasilHttp, cekBody = true) => {
  const headerId = res.headers.get("x-request-id") ?? "";
  assert.match(headerId, /^[0-9a-f-]{36}$/);
  if (cekBody) {
    assert.equal(sebagaiObjek(res.body).requestId, headerId);
  }
};

const kirim = async (path: string, init?: RequestInit): Promise<HasilHttp> => {
  const response = await fetch(`${baseUrl}${path}`, init);
  const text = await response.text();
  let body: unknown = null;
  if (text.length > 0) {
    try {
      body = JSON.parse(text);
    } catch {
      body = text;
    }
  }
  return { status: response.status, headers: response.headers, body };
};

const jsonPost = (body: unknown): RequestInit => ({
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: typeof body === "string" ? body : JSON.stringify(body),
});

const buatBuku = async (
  override: Partial<{ judul: string; penulis: string; stok: number }> = {},
) =>
  kirim(
    "/api/buku",
    jsonPost({
      judul: "Clean Code",
      penulis: "Robert Martin",
      stok: 5,
      ...override,
    }),
  );

before(async () => {
  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const alamat = server.address();
  if (alamat === null || typeof alamat === "string") {
    throw new Error("Alamat server test tidak tersedia");
  }
  baseUrl = `http://127.0.0.1:${alamat.port}`;
});

beforeEach(() => {
  bersihkanToko();
});

after(async () => {
  if (server) {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  }
});

describe("GET /health dan route tidak dikenal", () => {
  it("mengembalikan 200 dengan X-Request-Id yang sama di header dan body", async () => {
    const res = await kirim("/health");
    const isi = sebagaiObjek(res.body);
    assert.equal(res.status, 200);
    assert.equal(isi.success, true);
    cekRequestId(res);
  });

  it("mengembalikan 404 NOT_FOUND untuk endpoint yang tidak terdaftar", async () => {
    const res = await kirim("/tidak-ada");
    const isi = sebagaiObjek(res.body);
    assert.equal(res.status, 404);
    assert.equal(isi.success, false);
    assert.equal(isi.code, "NOT_FOUND");
    cekRequestId(res);
  });
});

describe("GET /api/buku dan filter", () => {
  it("mengembalikan array kosong saat belum ada data", async () => {
    const res = await kirim("/api/buku");
    const isi = sebagaiObjek(res.body);
    assert.equal(res.status, 200);
    assert.equal(isi.success, true);
    assert.deepEqual(isi.data, []);
    cekRequestId(res);
  });

  it("menyaring daftar buku sesuai query minStok", async () => {
    await buatBuku({ judul: "Stok Kecil", stok: 1 });
    await buatBuku({ judul: "Stok Besar", stok: 5 });

    const res = await kirim("/api/buku?minStok=3");
    const isi = sebagaiObjek(res.body);
    assert.equal(res.status, 200);
    assert.ok(Array.isArray(isi.data));
    assert.equal(isi.data.length, 1);
    assert.equal(sebagaiObjek(isi.data[0]).judul, "Stok Besar");
    cekRequestId(res);
  });

  it("menyaring judul tanpa membedakan huruf besar dan kecil", async () => {
    await buatBuku({ judul: "Clean Code", penulis: "Robert Martin", stok: 5 });
    await buatBuku({
      judul: "Domain-Driven Design",
      penulis: "Eric Evans",
      stok: 2,
    });

    const res = await kirim("/api/buku?judul=CLEAN");
    const isi = sebagaiObjek(res.body);
    assert.equal(res.status, 200);
    assert.ok(Array.isArray(isi.data));
    assert.equal(isi.data.length, 1);
    assert.equal(sebagaiObjek(isi.data[0]).judul, "Clean Code");
    cekRequestId(res);
  });

  it("menolak query minStok=abc dengan 400 VALIDATION_ERROR", async () => {
    const res = await kirim("/api/buku?minStok=abc");
    const isi = sebagaiObjek(res.body);
    assert.equal(res.status, 400);
    assert.equal(isi.success, false);
    assert.equal(isi.code, "VALIDATION_ERROR");
    assert.ok(Array.isArray(isi.details));
    cekRequestId(res);
  });
});

describe("GET /api/buku/:id", () => {
  it("mengembalikan detail buku yang ada", async () => {
    await buatBuku();
    const res = await kirim("/api/buku/1");
    const isi = sebagaiObjek(res.body);
    assert.equal(res.status, 200);
    assert.deepEqual(isi.data, {
      id: 1,
      judul: "Clean Code",
      penulis: "Robert Martin",
      stok: 5,
    });
    cekRequestId(res);
  });

  it("mengembalikan 404 NOT_FOUND jika id tidak ditemukan", async () => {
    const res = await kirim("/api/buku/999");
    const isi = sebagaiObjek(res.body);
    assert.equal(res.status, 404);
    assert.equal(isi.success, false);
    assert.equal(isi.code, "NOT_FOUND");
    cekRequestId(res);
  });

  it("menolak id bukan bilangan dengan 400 VALIDATION_ERROR", async () => {
    const res = await kirim("/api/buku/abc");
    const isi = sebagaiObjek(res.body);
    assert.equal(res.status, 400);
    assert.equal(isi.code, "VALIDATION_ERROR");
    cekRequestId(res);
  });
});

describe("POST /api/buku", () => {
  it("membuat buku baru dengan status 201 dan kontrak lengkap", async () => {
    const res = await buatBuku();
    const isi = sebagaiObjek(res.body);
    assert.equal(res.status, 201);
    assert.equal(isi.success, true);
    assert.deepEqual(isi.data, {
      id: 1,
      judul: "Clean Code",
      penulis: "Robert Martin",
      stok: 5,
    });
    cekRequestId(res);
  });

  it("menerima stok bernilai 0 sebagai uji regresi", async () => {
    const res = await buatBuku({ judul: "Buku Habis", stok: 0 });
    const isi = sebagaiObjek(res.body);
    assert.equal(res.status, 201);
    assert.equal(sebagaiObjek(isi.data).stok, 0);
    cekRequestId(res);
  });

  it("menolak judul dan penulis kosong dengan 400 VALIDATION_ERROR berisi dua pesan", async () => {
    const res = await kirim("/api/buku", jsonPost({ judul: "", penulis: "" }));
    const isi = sebagaiObjek(res.body);
    assert.equal(res.status, 400);
    assert.equal(isi.success, false);
    assert.equal(isi.code, "VALIDATION_ERROR");
    assert.deepEqual(isi.details, [
      "judul wajib diisi",
      "penulis wajib diisi",
    ]);
    cekRequestId(res);
  });

  it("menolak judul sepanjang 101 karakter dengan 400 VALIDATION_ERROR", async () => {
    const res = await buatBuku({ judul: "A".repeat(101) });
    const isi = sebagaiObjek(res.body);
    assert.equal(res.status, 400);
    assert.equal(isi.success, false);
    assert.equal(isi.code, "VALIDATION_ERROR");
    assert.deepEqual(isi.details, ["judul maksimal 100 karakter"]);
    cekRequestId(res);
  });

  it("menolak duplikat judul dan penulis berbeda kapitalisasi dengan 409 CONFLICT", async () => {
    await buatBuku();
    const res = await buatBuku({
      judul: "clean code",
      penulis: "robert martin",
      stok: 1,
    });
    const isi = sebagaiObjek(res.body);
    assert.equal(res.status, 409);
    assert.equal(isi.success, false);
    assert.equal(isi.code, "CONFLICT");
    cekRequestId(res);
  });

  it("memetakan body JSON rusak menjadi 400 VALIDATION_ERROR", async () => {
    const res = await kirim("/api/buku", jsonPost("{broken"));
    const isi = sebagaiObjek(res.body);
    assert.equal(res.status, 400);
    assert.equal(isi.code, "VALIDATION_ERROR");
    cekRequestId(res);
  });
});

describe("DELETE /api/buku/:id", () => {
  it("menghapus buku yang ada dan mengembalikan 204 beserta header X-Request-Id", async () => {
    await buatBuku();

    const resHapus = await kirim("/api/buku/1", { method: "DELETE" });
    assert.equal(resHapus.status, 204);
    assert.equal(resHapus.body, null);
    cekRequestId(resHapus, false);

    const resCek = await kirim("/api/buku/1");
    assert.equal(resCek.status, 404);
    assert.equal(sebagaiObjek(resCek.body).code, "NOT_FOUND");
  });

  it("menolak DELETE untuk buku yang tidak ditemukan dengan 404 NOT_FOUND", async () => {
    const res = await kirim("/api/buku/999", { method: "DELETE" });
    const isi = sebagaiObjek(res.body);
    assert.equal(res.status, 404);
    assert.equal(isi.success, false);
    assert.equal(isi.code, "NOT_FOUND");
    cekRequestId(res);
  });

  it("menolak id bukan bilangan pada DELETE dengan 400 VALIDATION_ERROR", async () => {
    const res = await kirim("/api/buku/abc", { method: "DELETE" });
    const isi = sebagaiObjek(res.body);
    assert.equal(res.status, 400);
    assert.equal(isi.code, "VALIDATION_ERROR");
    cekRequestId(res);
  });
});
