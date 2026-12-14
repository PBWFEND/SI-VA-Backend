/**
 * Latihan Individu Pertemuan 9 — Pengujian Authentication, Validasi NIM Unik Kedua, dan Verifikasi Hash
 * Mahasiswa: Nabilla Natasya Putri (NIM: 240160221029)
 */

import http from "node:http";
import path from "node:path";

process.env.DATABASE_URL =
  process.env.DATABASE_URL ??
  `file:${path.resolve(import.meta.dirname, "../tugas-otentikasi/prisma/dev.db")}`;

const { app } = await import("../tugas-otentikasi/app.ts");
const { prisma } = await import("../tugas-otentikasi/client.ts");

interface LatihanResult {
  no: number;
  skenario: string;
  method: string;
  endpoint: string;
  expectedStatus: number;
  actualStatus: number;
  status: "PASS" | "FAIL";
}

function createClient(pipeName: string) {
  return function request(method: string, pathUrl: string, body?: unknown): Promise<{ status: number; body: any }> {
    return new Promise((resolve, reject) => {
      const payload = body !== undefined ? (typeof body === "string" ? body : JSON.stringify(body)) : null;
      const headers: Record<string, string | number> = {};
      if (payload !== null) {
        headers["Content-Type"] = "application/json";
        headers["Content-Length"] = Buffer.byteLength(payload);
      }
      const req = http.request({ socketPath: pipeName, path: pathUrl, method, headers }, (res) => {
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

async function main() {
  const pipeName = `\\\\.\\pipe\\latihan-p9-${process.pid}-${Date.now()}`;
  const server = app.listen(pipeName);
  const request = createClient(pipeName);
  const results: LatihanResult[] = [];
  let no = 1;

  const uniqueSuffix = String(Date.now()).slice(-6);
  const email1 = `nabilla.lat9.${uniqueSuffix}@example.test`;
  const email2 = `della.lat9.${uniqueSuffix}@example.test`;
  const nim1 = `240160${uniqueSuffix}`;

  const record = (skenario: string, method: string, endpoint: string, expectedStatus: number, actualStatus: number, extraOk = true) => {
    results.push({
      no: no++,
      skenario,
      method,
      endpoint,
      expectedStatus,
      actualStatus,
      status: expectedStatus === actualStatus && extraOk ? "PASS" : "FAIL",
    });
  };

  try {
    const r1 = await request("POST", "/auth/register", {
      nama: "Nabilla Natasya Putri",
      nim: nim1,
      email: email1,
      password: "PasswordKuat#2026",
    });
    record("Register valid dengan NIM unik", "POST", "/auth/register", 201, r1.status, r1.body?.data?.nim === nim1 && !r1.body?.data?.passwordHash);

    const r2 = await request("POST", "/auth/register", {
      nama: "Akun Duplikat NIM",
      nim: nim1,
      email: email2,
      password: "PasswordKuat#2026",
    });
    record("Register dengan NIM duplikat ditolak", "POST", "/auth/register", 409, r2.status);

    const r3 = await request("POST", "/auth/register", {
      nama: "Format NIM Salah",
      nim: "2401-ABC",
      email: email2,
      password: "PasswordKuat#2026",
    });
    record("Register dengan format NIM tidak valid ditolak", "POST", "/auth/register", 400, r3.status);

    const r4 = await request("POST", "/auth/register", {
      nama: 12345,
      email: true,
      password: 12345678,
    });
    record("Register dengan tipe field keliru ditolak", "POST", "/auth/register", 400, r4.status);

    const r5 = await request("POST", "/auth/login", {
      email: email1,
      password: "PasswordKuat#2026",
    });
    record("Login kredensial benar", "POST", "/auth/login", 200, r5.status, !r5.body?.data?.passwordHash);

    const r6 = await request("POST", "/auth/login", {
      email: email1,
      password: "PasswordSalah123",
    });
    record("Login password salah", "POST", "/auth/login", 401, r6.status);

    const r7 = await request("POST", "/auth/login", {
      email: `tidak.terdaftar.${uniqueSuffix}@example.test`,
      password: "PasswordKuat#2026",
    });
    record("Login email tidak terdaftar", "POST", "/auth/login", 401, r7.status);

    const r8 = await request("POST", "/auth/login", {
      email: 99999,
      password: ["array"],
    });
    record("Login tipe field keliru ditolak", "POST", "/auth/login", 400, r8.status);

    await prisma.pengguna.deleteMany({ where: { email: { in: [email1, email2] } } });
  } finally {
    await prisma.$disconnect();
    server.close();
  }

  console.table(results);
  const failed = results.filter((item) => item.status === "FAIL");
  console.log(`Total Latihan P9: ${results.length}, PASS: ${results.length - failed.length}, FAIL: ${failed.length}`);
  if (failed.length > 0) process.exit(1);
}

main();
