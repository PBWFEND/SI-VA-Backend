/**
 * Test Suite Pertemuan 11 — Security Hardening API (Helmet, CORS, Rate Limiting, Input Validation, Body Limit, Error Non-Leakage)
 * Mahasiswa: Nabilla Natasya Putri (240160221029)
 */

import http from "node:http";
import path from "node:path";
import { config as loadDotenv } from "dotenv";

loadDotenv({ path: path.resolve(import.meta.dirname, ".env") });
const { createApp } = await import("./app.ts");
const { prisma } = await import("./client.ts");
const { createAuthRateLimiter, createGlobalRateLimiter } = await import("./src/middleware/security.middleware.ts");

interface TestResult {
  no: number;
  skenario: string;
  endpoint: string;
  expected: string;
  actual: string;
  status: "PASS" | "FAIL";
}

function createClient(pipeName: string) {
  return function request(
    method: string,
    pathUrl: string,
    body?: unknown,
    extraHeaders?: Record<string, string>
  ): Promise<{ status: number; headers: http.IncomingHttpHeaders; body: any }> {
    return new Promise((resolve, reject) => {
      const payload = body !== undefined ? (typeof body === "string" ? body : JSON.stringify(body)) : null;
      const headers: Record<string, string | number> = { ...extraHeaders };
      if (payload !== null) {
        if (!headers["Content-Type"]) headers["Content-Type"] = "application/json";
        headers["Content-Length"] = Buffer.byteLength(payload);
      }

      const req = http.request({ socketPath: pipeName, path: pathUrl, method, headers }, (res) => {
        let data = "";
        res.on("data", (c) => (data += c));
        res.on("end", () => {
          let parsed: any = null;
          try {
            parsed = JSON.parse(data);
          } catch {
            parsed = data;
          }
          resolve({ status: res.statusCode ?? 500, headers: res.headers, body: parsed });
        });
      });
      req.on("error", reject);
      if (payload !== null) req.write(payload);
      req.end();
    });
  };
}

async function run() {
  // Server 1: uji fungsional, header keamanan, CORS, validasi, body limit, RBAC, & regresi
  const appFunctional = createApp({ enableRateLimit: false });
  const pipe1 = `\\\\.\\pipe\\test-p11-fn-${process.pid}-${Date.now()}`;
  const server1 = appFunctional.listen(pipe1);
  const req1 = createClient(pipe1);

  // Server 2: uji rate limiting global & auth dengan batas terukur
  const appRate = createApp({
    globalLimiter: createGlobalRateLimiter(60_000, 12),
    authLimiter: createAuthRateLimiter(60_000, 3),
  });
  const pipe2 = `\\\\.\\pipe\\test-p11-rl-${process.pid}-${Date.now()}`;
  const server2 = appRate.listen(pipe2);
  const req2 = createClient(pipe2);

  const results: TestResult[] = [];
  let no = 1;
  const check = (skenario: string, endpoint: string, expected: string, actual: string, ok: boolean) => {
    results.push({ no: no++, skenario, endpoint, expected, actual, status: ok ? "PASS" : "FAIL" });
  };

  const ts = Date.now();
  const emailMhs = `p11.mhs.${ts}@example.test`;
  const emailAdmin = `p11.admin.${ts}@example.test`;
  let absensiId: number | null = null;

  try {
    // 1. Security Headers (Helmet + X-Request-Id + no X-Powered-By)
    const rHealth = await req1("GET", "/api/health");
    const hasHelmet =
      rHealth.headers["x-content-type-options"] === "nosniff" &&
      rHealth.headers["x-frame-options"] === "SAMEORIGIN" &&
      !rHealth.headers["x-powered-by"] &&
      typeof rHealth.headers["x-request-id"] === "string";
    check("Security headers Helmet & X-Request-Id aktif, tanpa X-Powered-By", "GET /api/health", "200 + headers", `${rHealth.status}`, rHealth.status === 200 && hasHelmet);

    // 2. CORS Origin Diizinkan vs Ditolak
    const rCorsOk = await req1("GET", "/api/health", undefined, { Origin: "http://localhost:5173" });
    check(
      "CORS origin terdaftar (http://localhost:5173) diizinkan",
      "GET /api/health",
      "ACAO header present",
      String(rCorsOk.headers["access-control-allow-origin"] ?? "none"),
      rCorsOk.headers["access-control-allow-origin"] === "http://localhost:5173"
    );

    const rCorsEvil = await req1("GET", "/api/health", undefined, { Origin: "https://evil.test" });
    check(
      "CORS origin tidak terdaftar (https://evil.test) ditolak header ACAO",
      "GET /api/health",
      "no ACAO header",
      String(rCorsEvil.headers["access-control-allow-origin"] ?? "none"),
      rCorsEvil.headers["access-control-allow-origin"] === undefined
    );

    // 3. Register & Login untuk token pengujian
    await req1("POST", "/auth/register", { nama: "Nabilla P11", email: emailMhs, password: "PasswordKuat#11" });
    await req1("POST", "/auth/register", { nama: "Admin P11", email: emailAdmin, password: "PasswordKuat#11" });
    await prisma.pengguna.update({ where: { email: emailAdmin }, data: { role: "admin" } });

    const rLoginMhs = await req1("POST", "/auth/login", { email: emailMhs, password: "PasswordKuat#11" });
    const rLoginAdmin = await req1("POST", "/auth/login", { email: emailAdmin, password: "PasswordKuat#11" });
    const tokMhs = rLoginMhs.body?.data?.token ?? "";
    const tokAdmin = rLoginAdmin.body?.data?.token ?? "";

    // 4. Validasi input & anti mass-assignment
    const rUnknown = await req1(
      "POST",
      "/absensi",
      { nim: "240160221029", nama: "Nabilla", tanggal: "2026-11-23", status: "Hadir", extraField: "hack" },
      { Authorization: `Bearer ${tokMhs}` }
    );
    check("Field asing (mass assignment) ditolak (400)", "POST /absensi", "400", String(rUnknown.status), rUnknown.status === 400);

    const rShortNama = await req1(
      "POST",
      "/absensi",
      { nim: "240160221029", nama: "A", tanggal: "2026-11-23", status: "Hadir" },
      { Authorization: `Bearer ${tokMhs}` }
    );
    check("Validasi panjang minimal nama (< 2) ditolak (400)", "POST /absensi", "400", String(rShortNama.status), rShortNama.status === 400);

    // 5. Validasi Query & Simulasi SQL Injection pada query nim
    const rBadStatus = await req1("GET", "/absensi?status=Bolos", undefined, { Authorization: `Bearer ${tokMhs}` });
    check("Validasi query status tidak valid ditolak (400)", "GET /absensi?status=Bolos", "400", String(rBadStatus.status), rBadStatus.status === 400);

    const rSqli = await req1("GET", `/absensi?nim=${encodeURIComponent("' OR '1'='1")}`, undefined, {
      Authorization: `Bearer ${tokMhs}`,
    });
    check(
      "Query SQLi aman via Prisma terparameterisasi (tidak bocor semua data/error SQL)",
      "GET /absensi?nim=' OR '1'='1",
      "200 (0 match) / 400",
      `${rSqli.status} (total=${rSqli.body?.total ?? "-"})`,
      rSqli.status === 200 && rSqli.body?.total === 0
    );

    const rOverflowId = await req1("GET", "/absensi/999999999999", undefined, { Authorization: `Bearer ${tokMhs}` });
    check("ID melebihi rentang integer 32-bit ditolak (400)", "GET /absensi/999999999999", "400", String(rOverflowId.status), rOverflowId.status === 400);

    // 6. Malformed JSON -> 400 & Body > 100kb -> 413
    const rBadJson = await req1("POST", "/auth/login", "{broken", { "Content-Type": "application/json" });
    check("Malformed JSON ditolak tanpa bocor stack trace (400)", "POST /auth/login", "400", String(rBadJson.status), rBadJson.status === 400 && !JSON.stringify(rBadJson.body).includes("SyntaxError"));

    const bigPayload = JSON.stringify({ email: "a@b.test", password: "x".repeat(120_000) });
    const rBigBody = await req1("POST", "/auth/login", bigPayload, { "Content-Type": "application/json" });
    check("Body melebihi batas 100kb ditolak (413)", "POST /auth/login", "413", String(rBigBody.status), rBigBody.status === 413);

    // 7. Regresi CRUD Absensi & RBAC
    const rPost = await req1(
      "POST",
      "/absensi",
      { nim: "240160221029", nama: "Nabilla Natasya Putri", tanggal: "2026-11-23", status: "Hadir", keterangan: "Uji P11" },
      { Authorization: `Bearer ${tokMhs}` }
    );
    absensiId = rPost.body?.data?.id ?? null;
    check("Regresi CRUD: POST /absensi berhasil (201)", "POST /absensi", "201", String(rPost.status), rPost.status === 201 && absensiId !== null);

    const rDelDeny = await req1("DELETE", `/absensi/${absensiId}`, undefined, { Authorization: `Bearer ${tokMhs}` });
    check("RBAC tetap aktif: Mahasiswa ditolak DELETE (403)", "DELETE /absensi/:id", "403", String(rDelDeny.status), rDelDeny.status === 403);

    const rDelOk = await req1("DELETE", `/absensi/${absensiId}`, undefined, { Authorization: `Bearer ${tokAdmin}` });
    check("Regresi CRUD: Admin DELETE /absensi/:id berhasil (204)", "DELETE /absensi/:id", "204", String(rDelOk.status), rDelOk.status === 204);
    absensiId = null;

    // 8. Rate Limiting pada Auth (/auth max 3) dan Global (max 12)
    const authStatuses: number[] = [];
    for (let i = 0; i < 4; i++) {
      const r = await req2("POST", "/auth/login", { email: emailMhs, password: "salah-password" });
      authStatuses.push(r.status);
    }
    check(
      "Rate limiting ketat pada /auth menolak percobaan ke-4 dengan 429",
      "POST /auth/login (4x)",
      "[401,401,401,429]",
      JSON.stringify(authStatuses),
      authStatuses[3] === 429
    );

    const globalStatuses: number[] = [];
    for (let i = 0; i < 10; i++) {
      const r = await req2("GET", "/api/health");
      globalStatuses.push(r.status);
    }
    check(
      "Rate limiting global menolak request melebihi limit dengan 429",
      "GET /api/health (burst)",
      "includes 429",
      JSON.stringify(globalStatuses),
      globalStatuses.includes(429)
    );

    await prisma.pengguna.deleteMany({ where: { email: { in: [emailMhs, emailAdmin] } } });
  } finally {
    if (absensiId !== null) {
      await prisma.absensi.deleteMany({ where: { id: absensiId } });
    }
    await prisma.$disconnect();
    server1.close();
    server2.close();
  }

  console.table(results);
  const failed = results.filter((r) => r.status === "FAIL");
  console.log(`Total P11: ${results.length}, PASS: ${results.length - failed.length}, FAIL: ${failed.length}`);
  if (failed.length > 0) process.exit(1);
}

run();
