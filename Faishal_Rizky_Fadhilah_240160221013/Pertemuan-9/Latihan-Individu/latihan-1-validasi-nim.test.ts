/**
 * Latihan Individu 1 (Pertemuan 9 §19):
 * Memanfaatkan implementasi aktual mini project UTS P8 (tanpa duplikasi kode)
 * untuk memverifikasi penambahan NIM sebagai identitas unik kedua dan validasi format 12 digit.
 *
 * Cara menjalankan:
 *   node --test --experimental-strip-types latihan-1-validasi-nim.test.ts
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

const EMAIL_1 = "latihan1-nim-a@example.com";
const EMAIL_2 = "latihan1-nim-b@example.com";
const NIM_VALID = "240160229601";
const PASS = "PasswordLatihan123";

let server: Server;
let baseUrl = "";

const postRegister = (body: unknown) =>
  fetch(`${baseUrl}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

const cleanup = async () => {
  await prisma.pengguna.deleteMany({
    where: {
      OR: [{ email: { in: [EMAIL_1, EMAIL_2] } }, { nim: NIM_VALID }],
    },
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

describe("Latihan 1 — NIM sebagai Identitas Unik Kedua & Validasi Format", () => {
  it("menolak format NIM yang tidak valid (bukan string 12 digit angka)", async () => {
    const cases = ["", "24016", "24016022960A", "240160229601999", 240160229601];
    for (const nim of cases) {
      const res = await postRegister({
        nama: "Uji Format NIM",
        email: EMAIL_2,
        nim,
        password: PASS,
      });
      assert.equal(res.status, 400);
    }
  });

  it("menerima NIM valid 12 digit (201) lalu menolak duplikasi NIM (409)", async () => {
    const r1 = await postRegister({
      nama: "Pemilik NIM Pertama",
      email: EMAIL_1,
      nim: NIM_VALID,
      password: PASS,
    });
    assert.equal(r1.status, 201);
    const b1 = (await r1.json()) as Record<string, any>;
    assert.equal(b1.data.nim, NIM_VALID);

    const r2 = await postRegister({
      nama: "Percobaan Duplikat NIM",
      email: EMAIL_2,
      nim: NIM_VALID,
      password: PASS,
    });
    assert.equal(r2.status, 409);
  });
});
