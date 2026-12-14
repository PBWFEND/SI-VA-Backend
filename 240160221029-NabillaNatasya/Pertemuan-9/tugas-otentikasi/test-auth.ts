/**
 * Test Suite Pertemuan 9 — Authentication & Regresi CRUD Absensi
 * Mahasiswa: Nabilla Natasya Putri (240160221029)
 */

import http from "node:http";
import { app } from "./app.ts";
import { prisma } from "./client.ts";

interface TestResult {
  no: number;
  skenario: string;
  endpoint: string;
  expectedStatus: number;
  actualStatus: number;
  status: "PASS" | "FAIL";
}

function createClient(pipeName: string) {
  return function request(method: string, path: string, body?: unknown): Promise<{ status: number; body: any }> {
    return new Promise((resolve, reject) => {
      const payload = body !== undefined ? (typeof body === "string" ? body : JSON.stringify(body)) : null;
      const headers: Record<string, string | number> = {};
      if (payload !== null) {
        headers["Content-Type"] = "application/json";
        headers["Content-Length"] = Buffer.byteLength(payload);
      }
      const req = http.request({ socketPath: pipeName, path, method, headers }, (res) => {
        let data = "";
        res.on("data", (chunk) => (data += chunk));
        res.on("end", () => {
          let parsed: any = null;
          try {
            parsed = JSON.parse(data);
          } catch {
            parsed = data;
          }
          resolve({ status: res.statusCode ?? 500, body: parsed });
        });
      });
      req.on("error", reject);
      if (payload !== null) req.write(payload);
      req.end();
    });
  };
}

async function run() {
  const pipeName = `\\\\.\\pipe\\test-p9-${process.pid}-${Date.now()}`;
  const server = app.listen(pipeName);
  const request = createClient(pipeName);
  const results: TestResult[] = [];
  let no = 1;

  const check = (skenario: string, endpoint: string, expectedStatus: number, actualStatus: number, okExtra = true) => {
    const pass = expectedStatus === actualStatus && okExtra;
    results.push({ no: no++, skenario, endpoint, expectedStatus, actualStatus, status: pass ? "PASS" : "FAIL" });
  };

  let createdAbsensiId: number | null = null;
  const testEmail = `nabilla.p9.${Date.now()}@example.test`;
  const testNim = `${Date.now()}`.slice(-12);

  try {
    // 1. Register berhasil tanpa nim
    const emailNoNim = `nonim.${Date.now()}@example.test`;
    const r1 = await request("POST", "/auth/register", {
      nama: "Ayu Lestari",
      email: emailNoNim,
      password: "password-kuat-123",
    });
    const noSensitive1 = r1.body?.data && !("password" in r1.body.data) && !("passwordHash" in r1.body.data);
    check("Register berhasil (tanpa NIM) & tanpa bocor hash", "POST /auth/register", 201, r1.status, Boolean(noSensitive1));

    // 2. Register berhasil dengan nim
    const r2 = await request("POST", "/auth/register", {
      nama: "Nabilla Natasya Putri",
      nim: testNim,
      email: testEmail,
      password: "password-kuat-123",
    });
    const noSensitive2 = r2.body?.data && !("password" in r2.body.data) && !("passwordHash" in r2.body.data);
    check("Register berhasil (dengan NIM) & tanpa bocor hash", "POST /auth/register", 201, r2.status, Boolean(noSensitive2));

    // 3. Cek database tidak menyimpan plaintext password (format scrypt$salt$key)
    const dbUser = await prisma.pengguna.findUnique({ where: { email: testEmail } });
    const isScrypt = Boolean(dbUser?.passwordHash.startsWith("scrypt$") && dbUser.passwordHash.split("$").length === 3 && dbUser.passwordHash !== "password-kuat-123");
    check("Password disimpan ter-hash scrypt di SQLite", "DB Check", 200, isScrypt ? 200 : 500, isScrypt);

    // 4. Register email duplikat -> 409
    const r4 = await request("POST", "/auth/register", {
      nama: "Duplikat Email",
      email: testEmail,
      password: "password-kuat-123",
    });
    check("Register email duplikat ditolak", "POST /auth/register", 409, r4.status);

    // 5. Register input tidak valid (format email & password pendek) -> 400
    const r5 = await request("POST", "/auth/register", {
      nama: "",
      email: "bukan-email",
      password: "123",
    });
    check("Register input tidak valid ditolak", "POST /auth/register", 400, r5.status);

    // 6. Register NIM format tidak valid -> 400
    const r6 = await request("POST", "/auth/register", {
      nama: "NIM Salah",
      nim: "abc",
      email: `nim.salah.${Date.now()}@example.test`,
      password: "password-kuat-123",
    });
    check("Register format NIM tidak valid ditolak", "POST /auth/register", 400, r6.status);

    // 7. Login berhasil -> 200 tanpa password/passwordHash
    const r7 = await request("POST", "/auth/login", {
      email: testEmail,
      password: "password-kuat-123",
    });
    const noSensitive7 = r7.body?.data && !("password" in r7.body.data) && !("passwordHash" in r7.body.data);
    check("Login kredensial benar berhasil tanpa bocor hash", "POST /auth/login", 200, r7.status, Boolean(noSensitive7));

    // 8. Login password salah -> 401
    const r8 = await request("POST", "/auth/login", {
      email: testEmail,
      password: "salah-password",
    });
    // 9. Login email tidak terdaftar -> 401 dengan pesan sama
    const r9 = await request("POST", "/auth/login", {
      email: "tidak.ada@example.test",
      password: "password-kuat-123",
    });
    const sameErrMsg = r8.body?.message === r9.body?.message;
    check("Login password salah ditolak (401)", "POST /auth/login", 401, r8.status, sameErrMsg);
    check("Login email tidak terdaftar ditolak pesan umum sama (401)", "POST /auth/login", 401, r9.status, sameErrMsg);

    // 10. Regresi fitur P8 CRUD Absensi
    const rHealth = await request("GET", "/api/health");
    check("Regresi P8: Health check", "GET /api/health", 200, rHealth.status);

    const rPostAbs = await request("POST", "/absensi", {
      nim: "240160221029",
      nama: "Nabilla Natasya Putri",
      tanggal: "2026-11-09",
      status: "Hadir",
      keterangan: "Uji regresi P9",
    });
    createdAbsensiId = rPostAbs.body?.data?.id ?? null;
    check("Regresi P8: POST /absensi", "POST /absensi", 201, rPostAbs.status, createdAbsensiId !== null);

    const rGetAbs = await request("GET", `/absensi/${createdAbsensiId}`);
    check("Regresi P8: GET /absensi/:id", "GET /absensi/:id", 200, rGetAbs.status);

    const rPatchAbs = await request("PATCH", `/absensi/${createdAbsensiId}`, { status: "Izin" });
    check("Regresi P8: PATCH /absensi/:id", "PATCH /absensi/:id", 200, rPatchAbs.status);

    const rDelAbs = await request("DELETE", `/absensi/${createdAbsensiId}`);
    check("Regresi P8: DELETE /absensi/:id", "DELETE /absensi/:id", 204, rDelAbs.status);
    createdAbsensiId = null;

    // Bersihkan user uji
    await prisma.pengguna.deleteMany({ where: { email: { in: [testEmail, emailNoNim] } } });
  } finally {
    if (createdAbsensiId !== null) {
      await prisma.absensi.deleteMany({ where: { id: createdAbsensiId } });
    }
    await prisma.$disconnect();
    server.close();
  }

  console.table(results);
  const failed = results.filter((r) => r.status === "FAIL");
  console.log(`Total: ${results.length}, PASS: ${results.length - failed.length}, FAIL: ${failed.length}`);
  if (failed.length > 0) process.exit(1);
}

run();

