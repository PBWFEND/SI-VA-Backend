import test from "node:test";
import assert from "node:assert/strict";
import {
  mulaiApp,
  hentikanApp,
  kirim,
  jsonRequest,
  sebagaiObjek,
  resetDb,
} from "../helpers.ts";
import { tutupDb, ambilDb } from "../../src/service/db.ts";

const { server, baseUrl } = await mulaiApp();

test.after(async () => {
  await hentikanApp(server);
});

test.beforeEach(() => {
  resetDb();
});

const registerAdmin = async () => {
  const res = await kirim(baseUrl, "/api/auth/register", jsonRequest("POST", {
    nama: "Admin Perpus",
    email: "admin@perpus.local",
    password: "rahasia123",
  }));
  return sebagaiObjek(res.body);
};

const registerAnggota = async () => {
  // pastikan admin pertama ada
  await registerAdmin();
  const res = await kirim(baseUrl, "/api/auth/register", jsonRequest("POST", {
    nama: "Anggota Satu",
    email: "anggota@perpus.local",
    password: "rahasia123",
  }));
  return sebagaiObjek(res.body);
};

test("GET /health mengembalikan status up", async () => {
  const res = await kirim(baseUrl, "/health");
  const body = sebagaiObjek(res.body);
  const data = sebagaiObjek(body.data);
  assert.equal(res.status, 200);
  assert.equal(body.success, true);
  assert.equal(data.status, "up");
  assert.match(res.headers.get("x-request-id") ?? "", /.+/);
});

test("GET /ready mengembalikan siap", async () => {
  const res = await kirim(baseUrl, "/ready");
  const body = sebagaiObjek(res.body);
  const data = sebagaiObjek(body.data);
  assert.equal(res.status, 200);
  assert.equal(data.status, "siap");
  assert.equal(data.database, "ok");
});

test("POST /api/auth/register berhasil dan user pertama jadi admin", async () => {
  const body = await registerAdmin();
  assert.equal(body.success, true);
  const data = sebagaiObjek(body.data);
  const user = sebagaiObjek(data.user);
  assert.equal(user.role, "admin");
  assert.equal(user.email, "admin@perpus.local");
  assert.equal(typeof data.token, "string");
});

test("POST /api/auth/register menolak email duplikat", async () => {
  await registerAdmin();
  const res = await kirim(baseUrl, "/api/auth/register", jsonRequest("POST", {
    nama: "Lain",
    email: "admin@perpus.local",
    password: "rahasia123",
  }));
  const body = sebagaiObjek(res.body);
  assert.equal(res.status, 409);
  assert.equal(body.code, "CONFLICT");
});

test("POST /api/auth/login berhasil dengan kredensial benar", async () => {
  await registerAdmin();
  const res = await kirim(baseUrl, "/api/auth/login", jsonRequest("POST", {
    email: "admin@perpus.local",
    password: "rahasia123",
  }));
  const body = sebagaiObjek(res.body);
  assert.equal(res.status, 200);
  assert.equal(body.success, true);
});

test("POST /api/auth/login menolak password salah", async () => {
  await registerAdmin();
  const res = await kirim(baseUrl, "/api/auth/login", jsonRequest("POST", {
    email: "admin@perpus.local",
    password: "salah",
  }));
  const body = sebagaiObjek(res.body);
  assert.equal(res.status, 401);
  assert.equal(body.code, "UNAUTHORIZED");
});

test("GET /api/auth/me membutuhkan token", async () => {
  const res = await kirim(baseUrl, "/api/auth/me");
  const body = sebagaiObjek(res.body);
  assert.equal(res.status, 401);
  assert.equal(body.code, "UNAUTHORIZED");
});

test("CRUD buku: admin bisa create, read, update, delete", async () => {
  const admin = sebagaiObjek(sebagaiObjek(await registerAdmin()).data);
  const token = String(admin.token);

  const buat = await kirim(baseUrl, "/api/buku", jsonRequest("POST", {
    judul: "Laskar Pelangi",
    penulis: "Andrea Hirata",
    penerbit: "Bentang Pustaka",
    tahunTerbit: 2005,
    stok: 4,
  }, token));
  assert.equal(buat.status, 201);
  const buku = sebagaiObjek(sebagaiObjek(buat.body).data);
  assert.equal(buku.judul, "Laskar Pelangi");
  const id = buku.id;

  const list = await kirim(baseUrl, "/api/buku");
  assert.equal(list.status, 200);
  const listData = sebagaiObjek(list.body).data as unknown[];
  assert.equal(listData.length, 1);

  const detail = await kirim(baseUrl, `/api/buku/${id}`);
  assert.equal(detail.status, 200);
  assert.equal(sebagaiObjek(sebagaiObjek(detail.body).data).penulis, "Andrea Hirata");

  const update = await kirim(baseUrl, `/api/buku/${id}`, jsonRequest("PATCH", { stok: 10 }, token));
  assert.equal(update.status, 200);
  assert.equal(sebagaiObjek(sebagaiObjek(update.body).data).stok, 10);

  const hapus = await kirim(baseUrl, `/api/buku/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
  assert.equal(hapus.status, 200);

  const setelahHapus = await kirim(baseUrl, `/api/buku/${id}`);
  assert.equal(setelahHapus.status, 404);
});

test("POST /api/buku menolak tanpa token", async () => {
  const res = await kirim(baseUrl, "/api/buku", jsonRequest("POST", {
    judul: "Buku X", penulis: "Penulis X",
  }));
  assert.equal(res.status, 401);
});

test("POST /api/buku menolak anggota (bukan admin)", async () => {
  const body = await registerAnggota();
  const token = String(sebagaiObjek(body.data).token);
  const res = await kirim(baseUrl, "/api/buku", jsonRequest("POST", {
    judul: "Buku X", penulis: "Penulis X",
  }, token));
  const resBody = sebagaiObjek(res.body);
  assert.equal(res.status, 403);
  assert.equal(resBody.code, "FORBIDDEN");
});

test("POST /api/buku menolak body tidak valid", async () => {
  const admin = sebagaiObjek(sebagaiObjek(await registerAdmin()).data);
  const token = String(admin.token);
  const res = await kirim(baseUrl, "/api/buku", jsonRequest("POST", { judul: "", penulis: "" }, token));
  const body = sebagaiObjek(res.body);
  assert.equal(res.status, 400);
  assert.equal(body.code, "VALIDATION_ERROR");
  assert.equal(Array.isArray(body.details), true);
});

test("POST /api/buku menolak duplikat judul+penulis", async () => {
  const admin = sebagaiObjek(sebagaiObjek(await registerAdmin()).data);
  const token = String(admin.token);
  const payload = { judul: "Buku Sama", penulis: "Penulis Sama", stok: 1 };
  const pertama = await kirim(baseUrl, "/api/buku", jsonRequest("POST", payload, token));
  assert.equal(pertama.status, 201);
  const kedua = await kirim(baseUrl, "/api/buku", jsonRequest("POST", payload, token));
  assert.equal(kedua.status, 409);
  assert.equal(sebagaiObjek(kedua.body).code, "CONFLICT");
});

test("GET /api/buku/:id menolak id tidak valid", async () => {
  const res = await kirim(baseUrl, "/api/buku/abc");
  const body = sebagaiObjek(res.body);
  assert.equal(res.status, 400);
  assert.equal(body.code, "VALIDATION_ERROR");
});

test("GET /api/buku/:id mengembalikan 404 untuk id yang tidak ada", async () => {
  const res = await kirim(baseUrl, "/api/buku/99999");
  const body = sebagaiObjek(res.body);
  assert.equal(res.status, 404);
  assert.equal(body.code, "NOT_FOUND");
});

test("JSON rusak menghasilkan 400", async () => {
  const res = await kirim(baseUrl, "/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{email:",
  });
  const body = sebagaiObjek(res.body);
  assert.equal(res.status, 400);
  assert.equal(body.code, "VALIDATION_ERROR");
});

test("Endpoint tidak dikenal menghasilkan 404", async () => {
  const res = await kirim(baseUrl, "/tidak-ada");
  const body = sebagaiObjek(res.body);
  assert.equal(res.status, 404);
  assert.equal(body.code, "NOT_FOUND");
  assert.equal(body.requestId, res.headers.get("x-request-id"));
});

test("Data buku tetap ada setelah koneksi DB dibuka ulang (simulasi restart)", async () => {
  const admin = sebagaiObjek(sebagaiObjek(await registerAdmin()).data);
  const token = String(admin.token);
  await kirim(baseUrl, "/api/buku", jsonRequest("POST", {
    judul: "Buku Persisten",
    penulis: "Penulis P",
    stok: 2,
  }, token));

  // Simulasi restart: tutup koneksi DB lalu buka lagi.
  tutupDb();
  ambilDb();

  const list = await kirim(baseUrl, "/api/buku");
  const data = sebagaiObjek(list.body).data as Array<Record<string, unknown>>;
  assert.equal(list.status, 200);
  assert.equal(data.length, 1);
  assert.equal(data[0].judul, "Buku Persisten");
});
