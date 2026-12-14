import assert from "node:assert/strict";
import { after, before, beforeEach, describe, it } from "node:test";
import {
  bersihkanDatabase,
  buatToken,
  mulaiServerUji,
  prisma,
  tutupDatabaseUji,
  type ServerUji,
} from "../helpers.ts";

describe("Integration Test Resource Absensi", () => {
  let srv: ServerUji;
  let tokenMahasiswa = "";
  let tokenAdmin = "";

  before(async () => {
    srv = await mulaiServerUji();
  });

  beforeEach(async () => {
    await bersihkanDatabase();
    const pengguna = await prisma.pengguna.create({
      data: {
        nama: "Nabilla Natasya Putri",
        nim: "240160221029",
        email: "nabilla@example.com",
        passwordHash: "scrypt$00$00",
        role: "mahasiswa",
      },
    });
    tokenMahasiswa = buatToken({ sub: pengguna.id, role: "mahasiswa" });
    tokenAdmin = buatToken({ sub: pengguna.id, role: "admin" });
  });

  after(async () => {
    await srv.tutup();
    await tutupDatabaseUji();
  });

  it("POST /absensi (positif & negatif): 201 pada data valid, 400 VALIDATION_ERROR & 401 UNAUTHORIZED pada gagal", async () => {
    const tanpaAuth = await srv.kirim("POST", "/absensi", {
      nim: "240160221029",
      nama: "Nabilla Natasya",
      tanggal: "2026-12-04",
      status: "Hadir",
    });
    assert.equal(tanpaAuth.status, 401);
    assert.equal(tanpaAuth.json?.["code"], "UNAUTHORIZED");

    const inputInvalid = await srv.kirim(
      "POST",
      "/absensi",
      {
        nim: "123",
        nama: "N",
        tanggal: "tidak-valid",
        status: "Libur",
      },
      { authorization: `Bearer ${tokenMahasiswa}` }
    );
    assert.equal(inputInvalid.status, 400);
    assert.equal(inputInvalid.json?.["code"], "VALIDATION_ERROR");
    assert.ok(Array.isArray(inputInvalid.json?.["details"]));
    assert.ok(inputInvalid.json?.["requestId"]);

    const panjangBerlebih = await srv.kirim(
      "POST",
      "/absensi",
      {
        nim: "240160221029",
        nama: "N".repeat(120),
        tanggal: "2026-12-04",
        status: "Hadir",
      },
      { authorization: `Bearer ${tokenMahasiswa}` }
    );
    assert.equal(panjangBerlebih.status, 400);
    assert.equal(panjangBerlebih.json?.["code"], "VALIDATION_ERROR");

    const sukses = await srv.kirim(
      "POST",
      "/absensi",
      {
        nim: "240160221029",
        nama: "Nabilla Natasya Putri",
        tanggal: "2026-12-04",
        status: "Hadir",
        keterangan: "Hadir tepat waktu",
      },
      { authorization: `Bearer ${tokenMahasiswa}` }
    );
    assert.equal(sukses.status, 201);
    assert.equal(sukses.json?.["success"], true);
    const created = sukses.json?.["data"] as Record<string, unknown>;
    assert.equal(created["nim"], "240160221029");
    assert.equal(created["status"], "Hadir");
  });

  it("GET /absensi mendukung filter status case-insensitive dan menolak query status ilegal", async () => {
    await prisma.absensi.createMany({
      data: [
        { nim: "240160221029", nama: "Nabilla", tanggal: new Date("2026-12-04"), status: "Hadir" },
        { nim: "240160221008", nama: "Della", tanggal: new Date("2026-12-04"), status: "Izin" },
      ],
    });

    const filterLower = await srv.kirim("GET", "/absensi?status=hadir", undefined, {
      authorization: `Bearer ${tokenMahasiswa}`,
    });
    assert.equal(filterLower.status, 200);
    assert.equal(filterLower.json?.["total"], 1);

    const filterBuruk = await srv.kirim("GET", "/absensi?status=Cuti", undefined, {
      authorization: `Bearer ${tokenMahasiswa}`,
    });
    assert.equal(filterBuruk.status, 400);
    assert.equal(filterBuruk.json?.["code"], "VALIDATION_ERROR");
  });

  it("GET /absensi/:id & PATCH /absensi/:id memeriksa 200, 400 VALIDATION_ERROR, 403 FORBIDDEN, dan 404 NOT_FOUND", async () => {
    const dibuat = await prisma.absensi.create({
      data: { nim: "240160221029", nama: "Nabilla", tanggal: new Date("2026-12-04"), status: "Hadir" },
    });

    const ok = await srv.kirim("GET", `/absensi/${dibuat.id}`, undefined, {
      authorization: `Bearer ${tokenMahasiswa}`,
    });
    assert.equal(ok.status, 200);

    const idBuruk = await srv.kirim("GET", "/absensi/bukan-angka", undefined, {
      authorization: `Bearer ${tokenMahasiswa}`,
    });
    assert.equal(idBuruk.status, 400);
    assert.equal(idBuruk.json?.["code"], "VALIDATION_ERROR");

    const tidakAda = await srv.kirim("GET", "/absensi/999999", undefined, {
      authorization: `Bearer ${tokenMahasiswa}`,
    });
    assert.equal(tidakAda.status, 404);
    assert.equal(tidakAda.json?.["code"], "NOT_FOUND");
    assert.equal(tidakAda.headers["x-request-id"], tidakAda.json?.["requestId"]);

    const mahasiswaUpdate = await srv.kirim(
      "PATCH",
      `/absensi/${dibuat.id}`,
      { status: "Izin" },
      { authorization: `Bearer ${tokenMahasiswa}` }
    );
    assert.equal(mahasiswaUpdate.status, 403);
    assert.equal(mahasiswaUpdate.json?.["code"], "FORBIDDEN");

    const adminUpdate = await srv.kirim(
      "PATCH",
      `/absensi/${dibuat.id}`,
      { status: "Sakit", keterangan: "Surat dokter" },
      { authorization: `Bearer ${tokenAdmin}` }
    );
    assert.equal(adminUpdate.status, 200);
    assert.equal((adminUpdate.json?.["data"] as Record<string, unknown>)["status"], "Sakit");
  });

  it("DELETE /absensi/:id mengembalikan 204 saat berhasil, 403 untuk mahasiswa, dan 404 saat ID tidak ada", async () => {
    const dibuat = await prisma.absensi.create({
      data: { nim: "240160221029", nama: "Nabilla", tanggal: new Date("2026-12-04"), status: "Hadir" },
    });

    const forbid = await srv.kirim("DELETE", `/absensi/${dibuat.id}`, undefined, {
      authorization: `Bearer ${tokenMahasiswa}`,
    });
    assert.equal(forbid.status, 403);
    assert.equal(forbid.json?.["code"], "FORBIDDEN");

    const delOk = await srv.kirim("DELETE", `/absensi/${dibuat.id}`, undefined, {
      authorization: `Bearer ${tokenAdmin}`,
    });
    assert.equal(delOk.status, 204);

    const delLagi = await srv.kirim("DELETE", `/absensi/${dibuat.id}`, undefined, {
      authorization: `Bearer ${tokenAdmin}`,
    });
    assert.equal(delLagi.status, 404);
    assert.equal(delLagi.json?.["code"], "NOT_FOUND");
  });
});
