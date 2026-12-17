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
import { dokumenOpenAPI } from "../../src/docs/openapi.ts";
import { cocokSkema } from "../../src/docs/skema.ts";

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
  return sebagaiObjek(sebagaiObjek(login.body).data).token as string;
};

describe("Integration Test — UAS Sistem Informasi Perpustakaan", () => {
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

  it("probe /health, /ready, /openapi.json, /docs, header keamanan, dan CORS berjalan sesuai kontrak", async () => {
    const health = await kirim(baseUrl, "/health");
    assert.equal(health.status, 200);
    assert.equal(health.headers.get("x-content-type-options"), "nosniff");
    assert.equal(health.headers.get("x-powered-by"), null);

    const ready = await kirim(baseUrl, "/ready", {
      headers: { Origin: "http://localhost:5173" },
    });
    assert.equal(ready.status, 200);
    assert.equal(ready.headers.get("access-control-allow-origin"), "http://localhost:5173");

    const evilCors = await kirim(baseUrl, "/health", {
      headers: { Origin: "https://evil.test" },
    });
    assert.equal(evilCors.headers.get("access-control-allow-origin"), null);

    const openapi = await kirim(baseUrl, "/openapi.json");
    assert.equal(openapi.status, 200);
    assert.equal(openapi.headers.get("cache-control"), "no-store");

    const docsRes = await fetch(`${baseUrl}/docs`);
    assert.equal(docsRes.status, 200);
    assert.ok((await docsRes.text()).includes("REST API Sistem Informasi Perpustakaan"));
  });

  it("authentication & authorization: scrypt hash tidak bocor, 401 tanpa/rusak token, 403 lintas role", async () => {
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
    assert.equal(reg.status, 201);
    const regObj = sebagaiObjek(reg.body);
    assert.equal(sebagaiObjek(regObj.data).passwordHash, undefined);
    assert.equal(
      cocokSkema({ $ref: "#/components/schemas/ResponsRegister" }, regObj, dokumenOpenAPI.components.schemas),
      true
    );

    const wrongLogin = await kirim(
      baseUrl,
      "/auth/login",
      jsonPost({ email: "octa@perpus.test", password: "salah-password" })
    );
    assert.equal(wrongLogin.status, 401);
    assert.equal(sebagaiObjek(wrongLogin.body).code, "UNAUTHORIZED");

    const noToken = await kirim(baseUrl, "/protected/me");
    assert.equal(noToken.status, 401);
    assert.equal(sebagaiObjek(noToken.body).code, "UNAUTHORIZED");

    const tokAnggota = await buatAkunDanToken("240160221033", "Anggota 2", "anggota2@perpus.test", "anggota");
    const forbiddenPengguna = await kirim(baseUrl, "/protected/pengguna", {
      headers: { Authorization: `Bearer ${tokAnggota}` },
    });
    assert.equal(forbiddenPengguna.status, 403);
    assert.equal(sebagaiObjek(forbiddenPengguna.body).code, "FORBIDDEN");
  });

  it("CRUD Buku lengkap, filter, validasi 400, 403 anggota, 404 NOT_FOUND, dan kesesuaian OpenAPI", async () => {
    const tokPetugas = await buatAkunDanToken("240160221002", "Petugas", "petugas@perpus.test", "petugas");
    const tokAnggota = await buatAkunDanToken("240160221032", "Octa", "octa@perpus.test", "anggota");

    const forbiddenCreate = await kirim(
      baseUrl,
      "/buku",
      jsonPost({ judul: "Clean Code", penulis: "Robert Martin", tahun: 2008, stok: 5 }, tokAnggota)
    );
    assert.equal(forbiddenCreate.status, 403);

    const created = await kirim(
      baseUrl,
      "/buku",
      jsonPost(
        { judul: "Clean Code", penulis: "Robert C. Martin", penerbit: "Prentice Hall", tahun: 2008, stok: 5 },
        tokPetugas
      )
    );
    assert.equal(created.status, 201);
    assert.equal(
      cocokSkema({ $ref: "#/components/schemas/ResponsBuku" }, created.body, dokumenOpenAPI.components.schemas),
      true
    );
    const id = sebagaiObjek(sebagaiObjek(created.body).data).id as number;

    const list = await kirim(baseUrl, "/buku?judul=clean&minStok=1", {
      headers: { Authorization: `Bearer ${tokAnggota}` },
    });
    assert.equal(list.status, 200);
    assert.equal(sebagaiObjek(list.body).total, 1);

    const badQuery = await kirim(baseUrl, "/buku?minStok=abc", {
      headers: { Authorization: `Bearer ${tokAnggota}` },
    });
    assert.equal(badQuery.status, 400);
    assert.equal(sebagaiObjek(badQuery.body).code, "VALIDATION_ERROR");

    const patched = await kirim(baseUrl, `/buku/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${tokPetugas}` },
      body: JSON.stringify({ stok: 8 }),
    });
    assert.equal(patched.status, 200);
    assert.equal(sebagaiObjek(sebagaiObjek(patched.body).data).stok, 8);

    const del = await kirim(baseUrl, `/buku/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${tokPetugas}` },
    });
    assert.equal(del.status, 204);

    const missing = await kirim(baseUrl, `/buku/${id}`, {
      headers: { Authorization: `Bearer ${tokAnggota}` },
    });
    assert.equal(missing.status, 404);
    assert.equal(sebagaiObjek(missing.body).code, "NOT_FOUND");
  });

  it("CRUD Anggota lengkap, konflik NIM 409, dan penghapusan khusus admin", async () => {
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

    const dup = await kirim(
      baseUrl,
      "/anggota",
      jsonPost({ nama: "Lain", nim: "240160221032", jurusan: "Informatika" }, tokPetugas)
    );
    assert.equal(dup.status, 409);
    assert.equal(sebagaiObjek(dup.body).code, "CONFLICT");

    const delPetugas = await kirim(baseUrl, `/anggota/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${tokPetugas}` },
    });
    assert.equal(delPetugas.status, 403);

    const delAdmin = await kirim(baseUrl, `/anggota/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${tokAdmin}` },
    });
    assert.equal(delAdmin.status, 204);
  });
});
