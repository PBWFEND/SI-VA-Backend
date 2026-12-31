import assert from "node:assert/strict";
import fs from "node:fs";
import type { Server } from "node:http";
import os from "node:os";
import path from "node:path";
import { after, before, beforeEach, describe, it } from "node:test";
import Database from "better-sqlite3";
import { app } from "../app.ts";
import { createPrismaClient, disconnectPrisma, getPrisma, setPrisma } from "../client.ts";
import { hashPassword, verifyPassword } from "../src/service/auth.service.ts";

let tempDir: string;
let dbPath: string;
let server: Server;
let baseUrl: string;

const MIGRATION_PATH = path.resolve(
  import.meta.dirname,
  "../prisma/migrations/20261109000000_add_pengguna_auth/migration.sql",
);

async function requestJson<T = Record<string, unknown>>(
  pathname: string,
  options: {
    method?: string;
    body?: unknown;
  } = {},
): Promise<{ status: number; body: T }> {
  const headers: Record<string, string> = {};
  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(`${baseUrl}${pathname}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });

  const text = await res.text();
  const parsed = (text.length > 0 ? JSON.parse(text) : {}) as T;
  return { status: res.status, body: parsed };
}

before(async () => {
  tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "p9-absensi-test-"));
  dbPath = path.join(tempDir, "test.db");

  const sql = fs.readFileSync(MIGRATION_PATH, "utf-8");
  const sqlite = new Database(dbPath);
  sqlite.exec(sql);
  sqlite.close();

  const prisma = createPrismaClient(`file:${dbPath}`);
  setPrisma(prisma);

  await new Promise<void>((resolve) => {
    server = app.listen(0, "127.0.0.1", () => {
      const address = server.address();
      if (address === null || typeof address === "string") {
        throw new Error("Gagal membaca port server test");
      }
      baseUrl = `http://127.0.0.1:${address.port}`;
      resolve();
    });
  });
});

beforeEach(async () => {
  const prisma = getPrisma();
  await prisma.absensi.deleteMany();
  await prisma.anggota.deleteMany();
  await prisma.pengguna.deleteMany();
});

after(async () => {
  if (server) {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => {
        if (err) {
          reject(err);
          return;
        }
        resolve();
      });
    });
  }
  await disconnectPrisma();
  if (tempDir && fs.existsSync(tempDir)) {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
});

describe("Pertemuan 9 - Password Hashing (scrypt + salt)", () => {
  it("menghasilkan salt acak unik untuk password yang sama dan memverifikasi dengan timingSafeEqual", async () => {
    const hashA = await hashPassword("RahasiaOrganisasi123");
    const hashB = await hashPassword("RahasiaOrganisasi123");

    assert.notEqual(hashA, hashB);
    assert.match(hashA, /^scrypt\$[0-9a-f]{32}\$[0-9a-f]{128}$/);
    assert.equal(await verifyPassword("RahasiaOrganisasi123", hashA), true);
    assert.equal(await verifyPassword("PasswordSalah123", hashA), false);
    assert.equal(await verifyPassword("RahasiaOrganisasi123", "invalid-format"), false);
  });
});

describe("Pertemuan 9 - System & Health Endpoints", () => {
  it("GET / dan GET /api/health merespons 200 serta route tak dikenal merespons 404", async () => {
    const rootRes = await requestJson<{ success: boolean; project: string }>("/");
    assert.equal(rootRes.status, 200);
    assert.equal(rootRes.body.success, true);
    assert.equal(rootRes.body.project, "Sistem Informasi Absensi Organisasi");

    const healthRes = await requestJson<{ success: boolean; message: string }>("/api/health");
    assert.equal(healthRes.status, 200);
    assert.equal(healthRes.body.success, true);

    const notFoundRes = await requestJson<{ success: boolean }>("/route-tidak-tersedia");
    assert.equal(notFoundRes.status, 404);
    assert.equal(notFoundRes.body.success, false);
  });
});

describe("Pertemuan 9 - Authentication (/auth/register & /auth/login)", () => {
  it("POST /auth/register berhasil menyimpan hash scrypt dan mengembalikan profil publik tanpa passwordHash", async () => {
    const res = await requestJson<{
      success: boolean;
      message: string;
      data: Record<string, unknown>;
    }>("/auth/register", {
      method: "POST",
      body: {
        nama: "Khoirunnisa Sholeha",
        email: "Khoirunnisa.P9@Organisasi.id",
        nim: "240160221018",
        password: "PasswordAman99",
      },
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.email, "khoirunnisa.p9@organisasi.id");
    assert.equal(res.body.data.nim, "240160221018");
    assert.equal(res.body.data.role, "anggota");
    assert.equal("password" in res.body.data, false);
    assert.equal("passwordHash" in res.body.data, false);

    const dbUser = await getPrisma().pengguna.findUnique({
      where: { email: "khoirunnisa.p9@organisasi.id" },
    });
    assert.ok(dbUser);
    assert.notEqual(dbUser.passwordHash, "PasswordAman99");
    assert.match(dbUser.passwordHash, /^scrypt\$[0-9a-f]{32}\$[0-9a-f]{128}$/);
  });

  it("POST /auth/register mendukung nim opsional dan menolak email atau NIM duplikat (409)", async () => {
    const first = await requestJson<{ success: boolean; data: { nim: string | null } }>(
      "/auth/register",
      {
        method: "POST",
        body: {
          nama: "Della Kartika",
          email: "della@organisasi.id",
          password: "PasswordAman99",
        },
      },
    );
    assert.equal(first.status, 201);
    assert.equal(first.body.data.nim, null);

    const withNim = await requestJson("/auth/register", {
      method: "POST",
      body: {
        nama: "Rico Muhammad F",
        email: "rico@organisasi.id",
        nim: "240160221031",
        password: "PasswordAman99",
      },
    });
    assert.equal(withNim.status, 201);

    const dupEmail = await requestJson<{ success: boolean; message: string }>("/auth/register", {
      method: "POST",
      body: {
        nama: "Duplikat Email",
        email: "della@organisasi.id",
        password: "PasswordAman99",
      },
    });
    assert.equal(dupEmail.status, 409);
    assert.equal(dupEmail.body.success, false);

    const dupNim = await requestJson<{ success: boolean; message: string }>("/auth/register", {
      method: "POST",
      body: {
        nama: "Duplikat NIM",
        email: "baru@organisasi.id",
        nim: "240160221031",
        password: "PasswordAman99",
      },
    });
    assert.equal(dupNim.status, 409);
    assert.equal(dupNim.body.success, false);
  });

  it("POST /auth/register menolak input tidak valid dan field terlarang seperti role (400)", async () => {
    const shortPassword = await requestJson<{ success: boolean }>("/auth/register", {
      method: "POST",
      body: {
        nama: "Nabilla Natasya Putri",
        email: "nabilla@organisasi.id",
        password: "123",
      },
    });
    assert.equal(shortPassword.status, 400);

    const badNim = await requestJson<{ success: boolean }>("/auth/register", {
      method: "POST",
      body: {
        nama: "Nabilla Natasya Putri",
        email: "nabilla@organisasi.id",
        nim: "ABC123",
        password: "PasswordAman99",
      },
    });
    assert.equal(badNim.status, 400);

    const badEmail = await requestJson<{ success: boolean }>("/auth/register", {
      method: "POST",
      body: {
        nama: "Nabilla Natasya Putri",
        email: "bukan-email",
        password: "PasswordAman99",
      },
    });
    assert.equal(badEmail.status, 400);

    const injectRole = await requestJson<{ success: boolean; message: string }>("/auth/register", {
      method: "POST",
      body: {
        nama: "Nabilla Natasya Putri",
        email: "nabilla@organisasi.id",
        password: "PasswordAman99",
        role: "admin",
      },
    });
    assert.equal(injectRole.status, 400);
    assert.match(injectRole.body.message, /role/);

    // Pengujian tipe field keliru (Latihan Individu P9)
    const wrongNamaType = await requestJson<{ success: boolean; message: string }>("/auth/register", {
      method: "POST",
      body: {
        nama: 12345,
        email: "nabilla@organisasi.id",
        password: "PasswordAman99",
      },
    });
    assert.equal(wrongNamaType.status, 400);
    assert.equal(wrongNamaType.body.success, false);

    const wrongNimType = await requestJson<{ success: boolean; message: string }>("/auth/register", {
      method: "POST",
      body: {
        nama: "Nabilla Natasya Putri",
        email: "nabilla@organisasi.id",
        nim: 240160221018,
        password: "PasswordAman99",
      },
    });
    assert.equal(wrongNimType.status, 400);
    assert.equal(wrongNimType.body.success, false);

    const wrongPasswordType = await requestJson<{ success: boolean }>("/auth/register", {
      method: "POST",
      body: {
        nama: "Nabilla Natasya Putri",
        email: "nabilla@organisasi.id",
        password: true,
      },
    });
    assert.equal(wrongPasswordType.status, 400);

    const arrayBody = await requestJson<{ success: boolean }>("/auth/register", {
      method: "POST",
      body: ["bukan-objek-json"],
    });
    assert.equal(arrayBody.status, 400);
  });

  it("POST /auth/login menolak tipe field keliru maupun body bukan objek JSON (400)", async () => {
    const wrongEmailType = await requestJson<{ success: boolean }>("/auth/login", {
      method: "POST",
      body: { email: 12345, password: "PasswordBenar123" },
    });
    assert.equal(wrongEmailType.status, 400);
    assert.equal(wrongEmailType.body.success, false);

    const wrongPasswordType = await requestJson<{ success: boolean }>("/auth/login", {
      method: "POST",
      body: { email: "khoirunnisa@organisasi.id", password: { nested: true } },
    });
    assert.equal(wrongPasswordType.status, 400);

    const nonObjectLogin = await requestJson<{ success: boolean }>("/auth/login", {
      method: "POST",
      body: ["bukan-objek"],
    });
    assert.equal(nonObjectLogin.status, 400);
  });

  it("POST /auth/login mengembalikan 200 tanpa hash dan pesan 401 identik untuk password salah atau akun tak ada", async () => {
    await requestJson("/auth/register", {
      method: "POST",
      body: {
        nama: "Khoirunnisa Sholeha",
        email: "khoirunnisa@organisasi.id",
        nim: "240160221018",
        password: "PasswordBenar123",
      },
    });

    const okLogin = await requestJson<{
      success: boolean;
      data: Record<string, unknown>;
    }>("/auth/login", {
      method: "POST",
      body: {
        email: "KHOIRUNNISA@organisasi.id",
        password: "PasswordBenar123",
      },
    });
    assert.equal(okLogin.status, 200);
    assert.equal(okLogin.body.success, true);
    assert.equal(okLogin.body.data.email, "khoirunnisa@organisasi.id");
    assert.equal("password" in okLogin.body.data, false);
    assert.equal("passwordHash" in okLogin.body.data, false);

    const wrongPass = await requestJson<{ success: boolean; message: string }>("/auth/login", {
      method: "POST",
      body: {
        email: "khoirunnisa@organisasi.id",
        password: "PasswordSalah123",
      },
    });
    assert.equal(wrongPass.status, 401);
    assert.equal(wrongPass.body.message, "Email atau password salah");

    const unknownEmail = await requestJson<{ success: boolean; message: string }>("/auth/login", {
      method: "POST",
      body: {
        email: "tidakada@organisasi.id",
        password: "PasswordSalah123",
      },
    });
    assert.equal(unknownEmail.status, 401);
    assert.equal(unknownEmail.body.message, wrongPass.body.message);

    const invalidInput = await requestJson<{ success: boolean }>("/auth/login", {
      method: "POST",
      body: {
        email: "bukan-email",
        password: "",
      },
    });
    assert.equal(invalidInput.status, 400);
  });
});

describe("Pertemuan 9 - CRUD Anggota (Pemulihan dari Pertemuan 8)", () => {
  it("mendukung GET list, GET by ID, POST, PATCH, dan DELETE beserta kasus error 400/404/409", async () => {
    const createRes = await requestJson<{
      success: boolean;
      data: { id_anggota: string; nama: string; nim: string; jabatan: string };
    }>("/anggota", {
      method: "POST",
      body: {
        id_anggota: "AGT01",
        nama: "Della Kartika",
        nim: "240160221001",
        jabatan: "Ketua",
      },
    });
    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.data.id_anggota, "AGT01");

    const dupRes = await requestJson<{ success: boolean }>("/anggota", {
      method: "POST",
      body: {
        id_anggota: "AGT01",
        nama: "Duplikat",
        nim: "240160221001",
        jabatan: "Anggota",
      },
    });
    assert.equal(dupRes.status, 409);

    const badCreate = await requestJson<{ success: boolean }>("/anggota", {
      method: "POST",
      body: {
        id_anggota: "AGT02",
        nama: "",
        nim: "240160221002",
        jabatan: "Sekretaris",
      },
    });
    assert.equal(badCreate.status, 400);

    const listRes = await requestJson<{ success: boolean; total: number; data: unknown[] }>(
      "/anggota",
    );
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.total, 1);

    const detailRes = await requestJson<{ success: boolean; data: { id_anggota: string } }>(
      "/anggota/AGT01",
    );
    assert.equal(detailRes.status, 200);
    assert.equal(detailRes.body.data.id_anggota, "AGT01");

    const notFoundGet = await requestJson<{ success: boolean }>("/anggota/AGT99");
    assert.equal(notFoundGet.status, 404);

    const patchRes = await requestJson<{
      success: boolean;
      data: { jabatan: string };
    }>("/anggota/AGT01", {
      method: "PATCH",
      body: { jabatan: "Sekretaris Umum" },
    });
    assert.equal(patchRes.status, 200);
    assert.equal(patchRes.body.data.jabatan, "Sekretaris Umum");

    const badPatch = await requestJson<{ success: boolean }>("/anggota/AGT01", {
      method: "PATCH",
      body: { id_anggota: "AGT02" },
    });
    assert.equal(badPatch.status, 400);

    const delRes = await requestJson("/anggota/AGT01", { method: "DELETE" });
    assert.equal(delRes.status, 204);

    const notFoundDel = await requestJson<{ success: boolean }>("/anggota/AGT01", {
      method: "DELETE",
    });
    assert.equal(notFoundDel.status, 404);
  });

  it("DELETE /anggota/:id mengembalikan 409 jika anggota masih direferensikan data absensi", async () => {
    await requestJson("/anggota", {
      method: "POST",
      body: {
        id_anggota: "AGT10",
        nama: "Nabilla Natasya Putri",
        nim: "240160221010",
        jabatan: "Bendahara",
      },
    });
    await requestJson("/absensi", {
      method: "POST",
      body: {
        id_absensi: "ABS10",
        id_anggota: "AGT10",
        kegiatan: "Rapat Kerja",
        tanggal: "2026-11-10",
        status: "Hadir",
      },
    });

    const delConflict = await requestJson<{ success: boolean }>("/anggota/AGT10", {
      method: "DELETE",
    });
    assert.equal(delConflict.status, 409);
  });
});

describe("Pertemuan 9 - CRUD Absensi (Pemulihan dari Pertemuan 8)", () => {
  beforeEach(async () => {
    await requestJson("/anggota", {
      method: "POST",
      body: {
        id_anggota: "AGT01",
        nama: "Khoirunnisa Sholeha",
        nim: "240160221018",
        jabatan: "Sekretaris",
      },
    });
  });

  it("mendukung POST, GET dengan filter, GET by ID, PATCH, dan DELETE beserta kasus error 400/404/409", async () => {
    const createRes = await requestJson<{
      success: boolean;
      data: { id_absensi: string; anggota: { nama: string }; status: string };
    }>("/absensi", {
      method: "POST",
      body: {
        id_absensi: "ABS01",
        id_anggota: "AGT01",
        kegiatan: "Rapat Pleno",
        tanggal: "2026-11-09",
        status: "Hadir",
      },
    });
    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.data.id_absensi, "ABS01");
    assert.equal(createRes.body.data.anggota.nama, "Khoirunnisa Sholeha");

    const dupAbsensi = await requestJson("/absensi", {
      method: "POST",
      body: {
        id_absensi: "ABS01",
        id_anggota: "AGT01",
        kegiatan: "Rapat Pleno",
        tanggal: "2026-11-09",
        status: "Hadir",
      },
    });
    assert.equal(dupAbsensi.status, 409);

    const missingMember = await requestJson("/absensi", {
      method: "POST",
      body: {
        id_absensi: "ABS02",
        id_anggota: "AGT99",
        kegiatan: "Rapat Pleno",
        tanggal: "2026-11-09",
        status: "Hadir",
      },
    });
    assert.equal(missingMember.status, 404);

    const invalidDate = await requestJson("/absensi", {
      method: "POST",
      body: {
        id_absensi: "ABS03",
        id_anggota: "AGT01",
        kegiatan: "Rapat Pleno",
        tanggal: "2026-02-30",
        status: "Hadir",
      },
    });
    assert.equal(invalidDate.status, 400);

    const listRes = await requestJson<{ success: boolean; total: number }>(
      "/absensi?status=Hadir&kegiatan=Pleno",
    );
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.total, 1);

    const badFilter = await requestJson("/absensi?status=Alpha");
    assert.equal(badFilter.status, 400);

    const detailRes = await requestJson<{ success: boolean; data: { id_absensi: string } }>(
      "/absensi/ABS01",
    );
    assert.equal(detailRes.status, 200);
    assert.equal(detailRes.body.data.id_absensi, "ABS01");

    const notFoundDetail = await requestJson("/absensi/ABS99");
    assert.equal(notFoundDetail.status, 404);

    const patchRes = await requestJson<{
      success: boolean;
      data: { status: string; kegiatan: string };
    }>("/absensi/ABS01", {
      method: "PATCH",
      body: { status: "Izin", kegiatan: "Rapat Evaluasi" },
    });
    assert.equal(patchRes.status, 200);
    assert.equal(patchRes.body.data.status, "Izin");
    assert.equal(patchRes.body.data.kegiatan, "Rapat Evaluasi");

    const badPatchId = await requestJson("/absensi/ABS01", {
      method: "PATCH",
      body: { id_absensi: "ABS99" },
    });
    assert.equal(badPatchId.status, 400);

    const delRes = await requestJson("/absensi/ABS01", { method: "DELETE" });
    assert.equal(delRes.status, 204);

    const notFoundDel = await requestJson("/absensi/ABS01", { method: "DELETE" });
    assert.equal(notFoundDel.status, 404);
  });
});
