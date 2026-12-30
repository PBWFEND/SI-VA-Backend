/**
 * Latihan Individu 2 (Pertemuan 9 §19):
 * Memanfaatkan implementasi aktual mini project UTS P8 (tanpa duplikasi kode)
 * untuk menguji login benar, password salah, email tidak terdaftar, dan tipe field keliru.
 *
 * Cara menjalankan:
 *   node --test --experimental-strip-types latihan-2-uji-login.test.ts
 */

import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Server } from "node:http";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const utsDir = path.resolve(__dirname, "../../Pertemuan-8/uts/240160221013-faishal-rizky-fadhilah");
const dbPath = path.join(utsDir, "prisma", "dev.db").replace(/\\/g, "/");
process.env.DATABASE_URL = `file:${dbPath}`;

const { app } = await import("../../Pertemuan-8/uts/240160221013-faishal-rizky-fadhilah/app.ts");
const { prisma } = await import("../../Pertemuan-8/uts/240160221013-faishal-rizky-fadhilah/src/config/client.ts");

const EMAIL = "latihan2-login@example.com";
const NIM = "240160229602";
const PASS = "PasswordLatihan123";

let server: Server;
let baseUrl = "";
let msgSalah = "";
let msgTidakTerdaftar = "";

const postJson = (path: string, body: unknown) =>
  fetch(`${baseUrl}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

const cleanup = async () => {
  await prisma.pengguna.deleteMany({
    where: { OR: [{ email: EMAIL }, { nim: NIM }] },
  });
};

before(async () => {
  await cleanup();
  await new Promise<void>((resolve) => {
    server = app.listen(0, () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${typeof addr === "object" && addr ? addr.port : 0}`;
      resolve();
    });
  });

  const reg = await postJson("/auth/register", {
    nama: "Uji Login Latihan 2",
    email: EMAIL,
    nim: NIM,
    password: PASS,
  });
  assert.equal(reg.status, 201);
});

after(async () => {
  await cleanup();
  if (server) {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  }
  await prisma.$disconnect();
});

describe("Latihan 2 — Pengujian Login", () => {
  it("login dengan kredensial benar mengembalikan 200 tanpa password/hash", async () => {
    const res = await postJson("/auth/login", { email: EMAIL, password: PASS });
    const body = (await res.json()) as Record<string, any>;
    const raw = JSON.stringify(body);

    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.email, EMAIL);
    assert.ok(!raw.includes("passwordHash"));
    assert.ok(!raw.includes(PASS));
  });

  it("login dengan password salah mengembalikan 401", async () => {
    const res = await postJson("/auth/login", { email: EMAIL, password: "salah" });
    const body = (await res.json()) as Record<string, any>;
    msgSalah = body.message;
    assert.equal(res.status, 401);
  });

  it("login dengan email tidak terdaftar mengembalikan 401 dengan pesan identik", async () => {
    const res = await postJson("/auth/login", {
      email: "tidak-ada-latihan2@example.com",
      password: PASS,
    });
    const body = (await res.json()) as Record<string, any>;
    msgTidakTerdaftar = body.message;
    assert.equal(res.status, 401);
    assert.equal(msgTidakTerdaftar, msgSalah);
  });

  it("login dengan tipe field keliru atau kosong mengembalikan 400", async () => {
    const rType = await postJson("/auth/login", { email: 12345, password: true });
    const rEmpty = await postJson("/auth/login", { email: EMAIL, password: "" });
    const rNull = await postJson("/auth/login", null);

    assert.equal(rType.status, 400);
    assert.equal(rEmpty.status, 400);
    assert.equal(rNull.status, 400);
  });
});
