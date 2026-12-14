import assert from "node:assert/strict";
import type { Server } from "node:http";
import { after, before, beforeEach, describe, it } from "node:test";
import { buatTokenUji, hentikanApp, jsonRequest, kirim, mulaiApp, prisma, sebagaiObjek } from "../helpers.ts";

let server: Server;
let baseUrl: string;
let tokenDosen: string;

before(async () => {
  const hasil = await mulaiApp();
  server = hasil.server;
  baseUrl = hasil.baseUrl;
  tokenDosen = buatTokenUji(1, "dosen");
});

after(async () => {
  await prisma.$disconnect();
  await hentikanApp(server);
});

beforeEach(async () => {
  await prisma.detailPengembalian.deleteMany();
  await prisma.pengembalian.deleteMany();
  await prisma.detailPeminjaman.deleteMany();
  await prisma.peminjaman.deleteMany();
  await prisma.buku.deleteMany();
  await prisma.anggota.deleteMany();
  await prisma.pengguna.deleteMany();
});

describe("Integrasi Database — Endpoint Utama (/auth, /buku, /anggota)", () => {
  it("POST /auth/register & POST /auth/login sukses, dan register email sama mengembalikan 409 CONFLICT", async () => {
    const reg1 = await kirim(
      baseUrl,
      "/auth/register",
      jsonRequest("POST", { nama: "Alya Ayu", email: "alya@example.com", password: "password123" }),
    );
    const isi1 = sebagaiObjek(reg1.body);
    assert.equal(reg1.status, 201);
    assert.equal(isi1.success, true);

    const regDup = await kirim(
      baseUrl,
      "/auth/register",
      jsonRequest("POST", { nama: "Alya Ayu", email: "alya@example.com", password: "password123" }),
    );
    assert.equal(regDup.status, 409);
    assert.equal(sebagaiObjek(regDup.body).code, "CONFLICT");

    const loginOk = await kirim(
      baseUrl,
      "/auth/login",
      jsonRequest("POST", { email: "alya@example.com", password: "password123" }),
    );
    const isiLogin = sebagaiObjek(loginOk.body);
    assert.equal(loginOk.status, 200);
    assert.equal(typeof (isiLogin.data as Record<string, unknown>).token, "string");
  });

  it("POST /buku, GET /buku/:id (200 & 404), dan DELETE /buku/:id (204 & 404) deterministik", async () => {
    const buat = await kirim(
      baseUrl,
      "/buku",
      jsonRequest(
        "POST",
        { isbn: "978-0-13-235088-4", judul: "Clean Code", penulis: "Robert Martin", tahun: 2008, stok: 5 },
        tokenDosen,
      ),
    );
    const isiBuat = sebagaiObjek(buat.body);
    assert.equal(buat.status, 201);
    const id = (isiBuat.data as { id: number }).id;

    const detail = await kirim(baseUrl, `/buku/${id}`);
    assert.equal(detail.status, 200);

    const hapus = await kirim(baseUrl, `/buku/${id}`, jsonRequest("DELETE", undefined, tokenDosen));
    assert.equal(hapus.status, 204);

    const setelahHapus = await kirim(baseUrl, `/buku/${id}`);
    assert.equal(setelahHapus.status, 404);
    assert.equal(sebagaiObjek(setelahHapus.body).code, "NOT_FOUND");
  });

  it("POST /anggota membuat data dan menolak NIM duplikat dengan 409 CONFLICT", async () => {
    const buat1 = await kirim(
      baseUrl,
      "/anggota",
      jsonRequest("POST", { nama: "Alya Ayu Meysha", nim: "240160221003", jurusan: "Sistem Informasi" }, tokenDosen),
    );
    assert.equal(buat1.status, 201);

    const buat2 = await kirim(
      baseUrl,
      "/anggota",
      jsonRequest("POST", { nama: "Lainnya", nim: "240160221003", jurusan: "Sistem Informasi" }, tokenDosen),
    );
    assert.equal(buat2.status, 409);
    assert.equal(sebagaiObjek(buat2.body).code, "CONFLICT");
  });
});
