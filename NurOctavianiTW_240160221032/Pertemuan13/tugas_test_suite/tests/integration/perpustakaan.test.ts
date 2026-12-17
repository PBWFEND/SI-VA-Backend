import assert from "node:assert/strict";
import { after, before, beforeEach, describe, it } from "node:test";
import type { Server } from "node:http";
import {
  bersihkanDatabaseUji,
  hentikanApp,
  jsonPost,
  kirim,
  mulaiApp,
  prisma,
  sebagaiObjek,
  tutupDatabaseUji,
} from "../helpers.ts";

let server: Server;
let baseUrl: string;

const buatAkunDanToken = async (
  nim: string,
  nama: string,
  email: string,
  role: "admin" | "petugas" | "anggota" = "anggota"
): Promise<string> => {
  const reg = await kirim(
    baseUrl,
    "/auth/register",
    jsonPost({ nim, nama, email, password: "password-kuat-123" })
  );
  assert.equal(reg.status, 201);

  if (role !== "anggota") {
    await prisma.pengguna.update({ where: { email }, data: { role } });
  }

  const login = await kirim(
    baseUrl,
    "/auth/login",
    jsonPost({ email, password: "password-kuat-123" })
  );
  assert.equal(login.status, 200);
  const body = sebagaiObjek(login.body);
  const data = sebagaiObjek(body.data);
  assert.equal(typeof data.token, "string");
  return data.token as string;
};

describe("Integration Test — Sistem Informasi Perpustakaan", () => {
  before(async () => {
    const started = await mulaiApp();
    server = started.server;
    baseUrl = started.baseUrl;
  });

  beforeEach(async () => {
    await bersihkanDatabaseUji();
  });

  after(async () => {
    await hentikanApp(server);
    await tutupDatabaseUji();
  });

  describe("Health & Korelasi X-Request-Id", () => {
    it("mengembalikan status 200 serta header X-Request-Id yang sama dengan body.requestId", async () => {
      const res = await kirim(baseUrl, "/api/health");
      const body = sebagaiObjek(res.body);
      const headerId = res.headers.get("x-request-id") ?? "";

      assert.equal(res.status, 200);
      assert.equal(body.success, true);
      assert.match(headerId, /^[0-9a-f-]{36}$/);
      assert.equal(body.requestId, headerId);
    });

    it("mengembalikan 404 NOT_FOUND dan requestId konsisten untuk endpoint tidak terdaftar", async () => {
      const res = await kirim(baseUrl, "/tidak-ada");
      const body = sebagaiObjek(res.body);
      const headerId = res.headers.get("x-request-id") ?? "";

      assert.equal(res.status, 404);
      assert.equal(body.success, false);
      assert.equal(body.code, "NOT_FOUND");
      assert.equal(body.requestId, headerId);
    });
  });

  describe("Endpoint Authentication (/auth/*)", () => {
    it("positif: mendaftarkan akun dengan role default anggota dan login mengembalikan token tanpa passwordHash", async () => {
      const reg = await kirim(
        baseUrl,
        "/auth/register",
        jsonPost({
          nim: "240160221032",
          nama: "Nur Octaviani Tri Wulandari",
          email: "octa@perpus.test",
          password: "password-kuat-123",
        })
      );
      const regBody = sebagaiObjek(reg.body);
      const regData = sebagaiObjek(regBody.data);

      assert.equal(reg.status, 201);
      assert.equal(regBody.success, true);
      assert.equal(regData.role, "anggota");
      assert.equal(regData.passwordHash, undefined);

      const login = await kirim(
        baseUrl,
        "/auth/login",
        jsonPost({ email: "octa@perpus.test", password: "password-kuat-123" })
      );
      const loginBody = sebagaiObjek(login.body);
      const loginData = sebagaiObjek(loginBody.data);

      assert.equal(login.status, 200);
      assert.equal(typeof loginData.token, "string");
    });

    it("negatif 1: menolak registrasi duplikat email atau NIM dengan 409 CONFLICT", async () => {
      await buatAkunDanToken("240160221032", "Octa", "octa@perpus.test", "anggota");
      const dup = await kirim(
        baseUrl,
        "/auth/register",
        jsonPost({
          nim: "240160221032",
          nama: "Duplikat",
          email: "baru@perpus.test",
          password: "password-kuat-123",
        })
      );
      const body = sebagaiObjek(dup.body);

      assert.equal(dup.status, 409);
      assert.equal(body.code, "CONFLICT");
    });

    it("negatif 2: menolak login password salah dengan 401 UNAUTHORIZED dan requestId", async () => {
      await buatAkunDanToken("240160221032", "Octa", "octa@perpus.test", "anggota");
      const res = await kirim(
        baseUrl,
        "/auth/login",
        jsonPost({ email: "octa@perpus.test", password: "salah-password" })
      );
      const body = sebagaiObjek(res.body);

      assert.equal(res.status, 401);
      assert.equal(body.code, "UNAUTHORIZED");
      assert.equal(typeof body.requestId, "string");
    });
  });

  describe("Authorization & Endpoint /protected/*", () => {
    it("menolak akses tanpa token (401) dan token rusak (401)", async () => {
      const noTok = await kirim(baseUrl, "/protected/me");
      assert.equal(noTok.status, 401);
      assert.equal(sebagaiObjek(noTok.body).code, "UNAUTHORIZED");

      const badTok = await kirim(baseUrl, "/protected/me", {
        headers: { Authorization: "Bearer token-rusak-123" },
      });
      assert.equal(badTok.status, 401);
      assert.equal(sebagaiObjek(badTok.body).code, "UNAUTHORIZED");
    });

    it("menolak role anggota mengakses /protected/pengguna (403) dan mengizinkan admin (200)", async () => {
      const tokAnggota = await buatAkunDanToken("240160221032", "Octa", "octa@perpus.test", "anggota");
      const tokAdmin = await buatAkunDanToken("240160221001", "Admin", "admin@perpus.test", "admin");

      const byAnggota = await kirim(baseUrl, "/protected/pengguna", {
        headers: { Authorization: `Bearer ${tokAnggota}` },
      });
      assert.equal(byAnggota.status, 403);
      assert.equal(sebagaiObjek(byAnggota.body).code, "FORBIDDEN");

      const byAdmin = await kirim(baseUrl, "/protected/pengguna", {
        headers: { Authorization: `Bearer ${tokAdmin}` },
      });
      assert.equal(byAdmin.status, 200);
      assert.equal(sebagaiObjek(byAdmin.body).total, 2);
    });
  });

  describe("Endpoint Buku (/buku)", () => {
    it("positif: petugas membuat buku (termasuk stok 0), menyaring case-insensitive, memperbarui, lalu menghapus", async () => {
      const tokPetugas = await buatAkunDanToken("240160221002", "Petugas", "petugas@perpus.test", "petugas");

      const created = await kirim(
        baseUrl,
        "/buku",
        jsonPost({ judul: "Clean Code", penulis: "Robert Martin", tahun: 2008, stok: 0 }, tokPetugas)
      );
      assert.equal(created.status, 201);
      const createdData = sebagaiObjek(sebagaiObjek(created.body).data);
      const bukuId = createdData.id as number;
      assert.equal(createdData.stok, 0);

      const filterRes = await kirim(baseUrl, "/buku?judul=clean", {
        headers: { Authorization: `Bearer ${tokPetugas}` },
      });
      assert.equal(filterRes.status, 200);
      assert.equal(sebagaiObjek(filterRes.body).total, 1);

      const patched = await kirim(baseUrl, `/buku/${bukuId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${tokPetugas}`,
        },
        body: JSON.stringify({ stok: 5 }),
      });
      assert.equal(patched.status, 200);
      assert.equal(sebagaiObjek(sebagaiObjek(patched.body).data).stok, 5);

      const deleted = await kirim(baseUrl, `/buku/${bukuId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${tokPetugas}` },
      });
      assert.equal(deleted.status, 204);

      const afterDelete = await kirim(baseUrl, `/buku/${bukuId}`, {
        headers: { Authorization: `Bearer ${tokPetugas}` },
      });
      assert.equal(afterDelete.status, 404);
      assert.equal(sebagaiObjek(afterDelete.body).code, "NOT_FOUND");
    });

    it("negatif 1: menolak anggota membuat buku dengan 403 FORBIDDEN", async () => {
      const tokAnggota = await buatAkunDanToken("240160221032", "Octa", "octa@perpus.test", "anggota");
      const res = await kirim(
        baseUrl,
        "/buku",
        jsonPost({ judul: "Clean Code", penulis: "Robert Martin", tahun: 2008, stok: 3 }, tokAnggota)
      );
      assert.equal(res.status, 403);
      assert.equal(sebagaiObjek(res.body).code, "FORBIDDEN");
    });

    it("negatif 2: menolak query minStok=abc dengan 400 VALIDATION_ERROR dan detail", async () => {
      const tokAnggota = await buatAkunDanToken("240160221032", "Octa", "octa@perpus.test", "anggota");
      const res = await kirim(baseUrl, "/buku?minStok=abc", {
        headers: { Authorization: `Bearer ${tokAnggota}` },
      });
      const body = sebagaiObjek(res.body);
      assert.equal(res.status, 400);
      assert.equal(body.code, "VALIDATION_ERROR");
      assert.ok(Array.isArray(body.details));
    });
  });

  describe("Endpoint Anggota (/anggota) & Determinisme", () => {
    it("positif: petugas membuat dan membaca anggota, lalu admin menghapus anggota", async () => {
      const tokPetugas = await buatAkunDanToken("240160221002", "Petugas", "petugas@perpus.test", "petugas");
      const tokAdmin = await buatAkunDanToken("240160221001", "Admin", "admin@perpus.test", "admin");

      const created = await kirim(
        baseUrl,
        "/anggota",
        jsonPost(
          { nama: "Nur Octaviani Tri Wulandari", nim: "240160221032", jurusan: "Sistem Informasi" },
          tokPetugas
        )
      );
      assert.equal(created.status, 201);
      const id = sebagaiObjek(sebagaiObjek(created.body).data).id as number;

      const list = await kirim(baseUrl, "/anggota", {
        headers: { Authorization: `Bearer ${tokPetugas}` },
      });
      assert.equal(list.status, 200);
      assert.equal(sebagaiObjek(list.body).total, 1);

      const delByAdmin = await kirim(baseUrl, `/anggota/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${tokAdmin}` },
      });
      assert.equal(delByAdmin.status, 204);
    });

    it("negatif 1 & 2: menolak duplikasi NIM anggota (409 CONFLICT) dan petugas menghapus anggota (403 FORBIDDEN)", async () => {
      const tokPetugas = await buatAkunDanToken("240160221002", "Petugas", "petugas@perpus.test", "petugas");

      const first = await kirim(
        baseUrl,
        "/anggota",
        jsonPost(
          { nama: "Nur Octaviani", nim: "240160221032", jurusan: "Sistem Informasi" },
          tokPetugas
        )
      );
      assert.equal(first.status, 201);
      const id = sebagaiObjek(sebagaiObjek(first.body).data).id as number;

      const dup = await kirim(
        baseUrl,
        "/anggota",
        jsonPost(
          { nama: "Nama Lain", nim: "240160221032", jurusan: "Informatika" },
          tokPetugas
        )
      );
      assert.equal(dup.status, 409);
      assert.equal(sebagaiObjek(dup.body).code, "CONFLICT");

      const delByPetugas = await kirim(baseUrl, `/anggota/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${tokPetugas}` },
      });
      assert.equal(delByPetugas.status, 403);
      assert.equal(sebagaiObjek(delByPetugas.body).code, "FORBIDDEN");
    });

    it("determinisme: database bersih sebelum test sehingga total anggota awal selalu 0", async () => {
      const tokPetugas = await buatAkunDanToken("240160221002", "Petugas", "petugas@perpus.test", "petugas");
      const list = await kirim(baseUrl, "/anggota", {
        headers: { Authorization: `Bearer ${tokPetugas}` },
      });
      assert.equal(list.status, 200);
      assert.equal(sebagaiObjek(list.body).total, 0);
    });
  });
});
