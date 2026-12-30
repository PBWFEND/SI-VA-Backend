/**
 * Test Suite Tugas Authentication — Pertemuan 9.
 * Mengimpor langsung implementasi terintegrasi dari mini project UTS P8
 * sehingga dapat dijalankan ulang dari folder Tugas-Authentication tanpa menyalin node_modules/database.
 *
 * Cara menjalankan:
 *   node --test --experimental-strip-types tests/auth.test.ts
 */

import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Server } from "node:http";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const utsDir = path.resolve(
  __dirname,
  "../../../Pertemuan-8/uts/240160221013-faishal-rizky-fadhilah"
);
const dbPath = path.join(utsDir, "prisma", "dev.db").replace(/\\/g, "/");
process.env.DATABASE_URL = `file:${dbPath}`;

const { app } = await import(
  "../../../Pertemuan-8/uts/240160221013-faishal-rizky-fadhilah/app.ts"
);
const { prisma } = await import(
  "../../../Pertemuan-8/uts/240160221013-faishal-rizky-fadhilah/src/config/client.ts"
);
const { hashPassword, verifikasiPassword } = await import(
  "../../../Pertemuan-8/uts/240160221013-faishal-rizky-fadhilah/src/service/auth.service.ts"
);

const TEST_EMAIL = "tugas-auth-p9@example.com";
const TEST_EMAIL_DUP = "tugas-auth-p9-dup@example.com";
const TEST_NIM = "240160229501";
const TEST_NIM_DUP = "240160229502";
const TEST_MHS_NIM = "240160229599";
const TEST_PASS = "ContohPassword123!";

let server: Server;
let baseUrl = "";
let msgWrongPassword = "";
let msgUnknownEmail = "";

const postJson = (endpoint: string, body: unknown) =>
  fetch(`${baseUrl}${endpoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

const cleanupTestRecords = async () => {
  await prisma.pengguna.deleteMany({
    where: {
      OR: [
        { email: { in: [TEST_EMAIL, TEST_EMAIL_DUP] } },
        { nim: { in: [TEST_NIM, TEST_NIM_DUP] } },
      ],
    },
  });
  await prisma.mahasiswa.deleteMany({
    where: { nim: TEST_MHS_NIM },
  });
};

before(async () => {
  await cleanupTestRecords();
  await new Promise<void>((resolve) => {
    server = app.listen(0, () => {
      const addr = server.address();
      const port = typeof addr === "object" && addr ? addr.port : 0;
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

after(async () => {
  await cleanupTestRecords();
  if (server) {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  }
  await prisma.$disconnect();
});

describe("Tugas Authentication P9 — Password Hashing (node:crypto)", () => {
  it("menghasilkan format scrypt$<salt-hex>$<derived-key-hex> dengan salt acak berbeda", async () => {
    const h1 = await hashPassword(TEST_PASS);
    const h2 = await hashPassword(TEST_PASS);
    const parts = h1.split("$");

    assert.equal(parts.length, 3);
    assert.equal(parts[0], "scrypt");
    assert.match(parts[1], /^[0-9a-f]{32}$/);
    assert.match(parts[2], /^[0-9a-f]{128}$/);
    assert.ok(!h1.includes(TEST_PASS));
    assert.notEqual(parts[1], h2.split("$")[1]);
  });

  it("memverifikasi password benar, menolak password salah, dan menolak hash rusak secara aman", async () => {
    const h = await hashPassword(TEST_PASS);

    assert.equal(await verifikasiPassword(TEST_PASS, h), true);
    assert.equal(await verifikasiPassword("PasswordSalah!", h), false);
    assert.equal(await verifikasiPassword(TEST_PASS, ""), false);
    assert.equal(await verifikasiPassword(TEST_PASS, "plaintext"), false);
    assert.equal(await verifikasiPassword(TEST_PASS, "sha256$aaaa$bbbb"), false);
    assert.equal(await verifikasiPassword(TEST_PASS, "scrypt$bukanhex$1234"), false);
    assert.equal(
      await verifikasiPassword(TEST_PASS, `scrypt$${"a".repeat(32)}$${"b".repeat(10)}`),
      false
    );
  });
});

describe("Tugas Authentication P9 — POST /auth/register", () => {
  it("berhasil mendaftarkan pengguna valid (201) tanpa password atau passwordHash", async () => {
    const res = await postJson("/auth/register", {
      nama: "Pengguna Tugas Auth P9",
      email: "  Tugas-Auth-P9@Example.COM ",
      nim: TEST_NIM,
      password: TEST_PASS,
    });
    const body = (await res.json()) as Record<string, any>;
    const raw = JSON.stringify(body);

    assert.equal(res.status, 201);
    assert.equal(body.success, true);
    assert.equal(body.data.email, TEST_EMAIL);
    assert.equal(body.data.nim, TEST_NIM);
    assert.ok(!raw.includes(TEST_PASS));
    assert.ok(!raw.includes("passwordHash"));
    assert.ok(!raw.includes("scrypt$"));
  });

  it("menolak email duplikat (409)", async () => {
    const res = await postJson("/auth/register", {
      nama: "Duplikat Email",
      email: TEST_EMAIL,
      nim: TEST_NIM_DUP,
      password: TEST_PASS,
    });
    assert.equal(res.status, 409);
  });

  it("menolak NIM duplikat (409)", async () => {
    const res = await postJson("/auth/register", {
      nama: "Duplikat NIM",
      email: TEST_EMAIL_DUP,
      nim: TEST_NIM,
      password: TEST_PASS,
    });
    assert.equal(res.status, 409);
  });

  it("menolak NIM bukan 12 digit angka (400)", async () => {
    const rShort = await postJson("/auth/register", {
      nama: "A",
      email: "valid-short@example.com",
      nim: "24016",
      password: TEST_PASS,
    });
    const rAlpha = await postJson("/auth/register", {
      nama: "A",
      email: "valid-alpha@example.com",
      nim: "24016022950A",
      password: TEST_PASS,
    });
    assert.equal(rShort.status, 400);
    assert.equal(rAlpha.status, 400);
  });

  it("menolak input tidak valid, tipe salah, array, body kosong {}, dan null (400)", async () => {
    const rEmail = await postJson("/auth/register", { nama: "A", email: "bukan-email", nim: TEST_NIM_DUP, password: TEST_PASS });
    const rNama = await postJson("/auth/register", { nama: "   ", email: "valid-nama@example.com", nim: TEST_NIM_DUP, password: TEST_PASS });
    const rPass = await postJson("/auth/register", { nama: "A", email: "valid-pass@example.com", nim: TEST_NIM_DUP, password: "1234567" });
    const rType = await postJson("/auth/register", { nama: 123, email: "valid-type@example.com", nim: 240160229502, password: TEST_PASS });
    const rArray = await postJson("/auth/register", ["invalid"]);
    const rEmpty = await postJson("/auth/register", {});
    const rNull = await postJson("/auth/register", null);

    assert.equal(rEmail.status, 400);
    assert.equal(rNama.status, 400);
    assert.equal(rPass.status, 400);
    assert.equal(rType.status, 400);
    assert.equal(rArray.status, 400);
    assert.equal(rEmpty.status, 400);
    assert.equal(rNull.status, 400);
  });

  it("menyimpan passwordHash ber-salt di database, bukan plaintext", async () => {
    const row = await prisma.pengguna.findUnique({ where: { email: TEST_EMAIL } });
    assert.ok(row !== null);
    assert.match(row.passwordHash, /^scrypt\$[0-9a-f]{32}\$[0-9a-f]{128}$/);
    assert.ok(!row.passwordHash.includes(TEST_PASS));
  });
});

describe("Tugas Authentication P9 — POST /auth/login", () => {
  it("berhasil login dengan kredensial benar (200) tanpa password/hash/token", async () => {
    const res = await postJson("/auth/login", {
      email: "  TUGAS-AUTH-P9@example.com ",
      password: TEST_PASS,
    });
    const body = (await res.json()) as Record<string, any>;
    const raw = JSON.stringify(body);

    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.email, TEST_EMAIL);
    assert.equal("token" in body, false);
    assert.ok(!raw.includes(TEST_PASS));
    assert.ok(!raw.includes("passwordHash"));
    assert.ok(!raw.includes("scrypt$"));
  });

  it("menolak password salah termasuk < 8 karakter (401)", async () => {
    const res = await postJson("/auth/login", { email: TEST_EMAIL, password: "salah" });
    const body = (await res.json()) as Record<string, any>;
    msgWrongPassword = body.message;
    assert.equal(res.status, 401);
  });

  it("menolak email tidak terdaftar dengan pesan identik (401)", async () => {
    const res = await postJson("/auth/login", { email: "tidak-ada-tugas-p9@example.com", password: TEST_PASS });
    const body = (await res.json()) as Record<string, any>;
    msgUnknownEmail = body.message;
    assert.equal(res.status, 401);
    assert.equal(msgUnknownEmail, msgWrongPassword);
  });

  it("menolak password kosong, email invalid, tipe salah, null, dan {} (400)", async () => {
    const rEmpty = await postJson("/auth/login", { email: TEST_EMAIL, password: "" });
    const rEmail = await postJson("/auth/login", { email: "salah-format", password: TEST_PASS });
    const rType = await postJson("/auth/login", { email: 12345, password: true });
    const rNull = await postJson("/auth/login", null);
    const rEmptyObj = await postJson("/auth/login", {});

    assert.equal(rEmpty.status, 400);
    assert.equal(rEmail.status, 400);
    assert.equal(rType.status, 400);
    assert.equal(rNull.status, 400);
    assert.equal(rEmptyObj.status, 400);
  });
});

describe("Regresi Dasar P8 — Health Check dan CRUD Mahasiswa", () => {
  it("GET /api/health mengembalikan 200", async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
  });

  it("GET, POST, dan DELETE /mahasiswa tetap berfungsi", async () => {
    const g0 = await fetch(`${baseUrl}/mahasiswa`);
    assert.equal(g0.status, 200);
    const p = await postJson("/mahasiswa", { nim: TEST_MHS_NIM, nama: "Uji Regresi P8", prodi: "Sistem Informasi", angkatan: 2024 });
    assert.equal(p.status, 201);
    const g1 = await fetch(`${baseUrl}/mahasiswa/${TEST_MHS_NIM}`);
    assert.equal(g1.status, 200);
    const d = await fetch(`${baseUrl}/mahasiswa/${TEST_MHS_NIM}`, { method: "DELETE" });
    assert.equal(d.status, 204);
  });
});
