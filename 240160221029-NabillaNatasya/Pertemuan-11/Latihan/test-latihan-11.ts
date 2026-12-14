/**
 * Latihan Individu Pertemuan 11 — Uji Strict Rate Limiting, Validasi Panjang Minimal/Maksimal, & CORS Origin
 * Mahasiswa: Nabilla Natasya Putri (NIM: 240160221029)
 */

import http from "node:http";
import path from "node:path";

process.loadEnvFile(path.resolve(import.meta.dirname, "../tugas-keamanan/.env"));
process.env.DATABASE_URL =
  `file:${path.resolve(import.meta.dirname, "../tugas-keamanan/prisma/dev.db")}`;

const { createApp } = await import("../tugas-keamanan/app.ts");
const { prisma } = await import("../tugas-keamanan/client.ts");
const { createAuthRateLimiter, createGlobalRateLimiter } = await import(
  "../tugas-keamanan/src/middleware/security.middleware.ts"
);

function createClient(pipeName: string) {
  return function request(
    method: string,
    pathUrl: string,
    body?: unknown,
    extraHeaders?: Record<string, string>
  ): Promise<{ status: number; headers: http.IncomingHttpHeaders; body: any }> {
    return new Promise((resolve, reject) => {
      const payload = body !== undefined ? JSON.stringify(body) : null;
      const headers: Record<string, string | number> = { ...extraHeaders };
      if (payload !== null) {
        headers["Content-Type"] = "application/json";
        headers["Content-Length"] = Buffer.byteLength(payload);
      }

      const req = http.request({ socketPath: pipeName, path: pathUrl, method, headers }, (res) => {
        let data = "";
        res.on("data", (c) => (data += c));
        res.on("end", () => {
          try {
            resolve({ status: res.statusCode ?? 500, headers: res.headers, body: JSON.parse(data) });
          } catch {
            resolve({ status: res.statusCode ?? 500, headers: res.headers, body: data });
          }
        });
      });
      req.on("error", reject);
      if (payload !== null) req.write(payload);
      req.end();
    });
  };
}

async function main() {
  const app = createApp({
    globalLimiter: createGlobalRateLimiter(60_000, 30),
    authLimiter: createAuthRateLimiter(60_000, 3),
  });
  const pipe = `\\\\.\\pipe\\latihan-p11-${process.pid}-${Date.now()}`;
  const server = app.listen(pipe);
  const req = createClient(pipe);
  const results: Array<{ no: number; skenario: string; expected: string; actual: string; status: "PASS" | "FAIL" }> = [];
  let no = 1;
  const check = (skenario: string, expected: string, actual: string, ok: boolean) =>
    results.push({ no: no++, skenario, expected, actual, status: ok ? "PASS" : "FAIL" });

  const ts = Date.now();
  const email = `lat11.${ts}@example.test`;

  try {
    // 1. Validasi panjang minimal nama pada register (< 2 karakter)
    const rMinNama = await req("POST", "/auth/register", {
      nama: "N",
      email,
      password: "PasswordKuat#11",
    });
    check("Register dengan nama terlalu pendek (1 karakter) ditolak 400", "400", String(rMinNama.status), rMinNama.status === 400);

    // 2. Validasi CORS origin tidak terdaftar
    const rEvil = await req("GET", "/api/health", undefined, { Origin: "https://evil.test" });
    check(
      "Origin https://evil.test tidak menerima header Access-Control-Allow-Origin",
      "undefined",
      String(rEvil.headers["access-control-allow-origin"]),
      rEvil.headers["access-control-allow-origin"] === undefined
    );

    // 3. Validasi CORS origin terdaftar
    const rAllowed = await req("GET", "/api/health", undefined, { Origin: "http://localhost:3000" });
    check(
      "Origin http://localhost:3000 menerima header Access-Control-Allow-Origin",
      "http://localhost:3000",
      String(rAllowed.headers["access-control-allow-origin"]),
      rAllowed.headers["access-control-allow-origin"] === "http://localhost:3000"
    );

    // 4. Rate limiting ketat pada /auth/login (limit 3 -> request ke-4 menjadi 429)
    const statuses: number[] = [];
    for (let i = 0; i < 4; i++) {
      const r = await req("POST", "/auth/login", { email, password: "PasswordSalah123" });
      statuses.push(r.status);
    }
    check("Rate limit ketat endpoint /auth menolak request ke-4 dengan 429", "429", String(statuses[3]), statuses[3] === 429);
  } finally {
    await prisma.pengguna.deleteMany({ where: { email } });
    await prisma.$disconnect();
    server.close();
  }

  console.table(results);
  const failed = results.filter((r) => r.status === "FAIL");
  console.log(`Total Latihan P11: ${results.length}, PASS: ${results.length - failed.length}, FAIL: ${failed.length}`);
  if (failed.length > 0) process.exit(1);
}

main();
