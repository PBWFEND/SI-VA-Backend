/**
 * Test Suite Pertemuan 10 — JWT, Authentication, Role Authorization, & Regresi Absensi P8
 * Mahasiswa: Nabilla Natasya Putri (240160221029)
 */

import http from "node:http";
import { app } from "./app.ts";
import { prisma } from "./client.ts";
import { buatToken } from "./src/service/token.service.ts";

interface TestResult {
  no: number;
  skenario: string;
  endpoint: string;
  expectedStatus: number;
  actualStatus: number;
  status: "PASS" | "FAIL";
}

function createClient(pipeName: string) {
  return function request(
    method: string,
    path: string,
    body?: unknown,
    token?: string
  ): Promise<{ status: number; body: any }> {
    return new Promise((resolve, reject) => {
      const payload = body !== undefined ? (typeof body === "string" ? body : JSON.stringify(body)) : null;
      const headers: Record<string, string | number> = {};
      if (payload !== null) {
        headers["Content-Type"] = "application/json";
        headers["Content-Length"] = Buffer.byteLength(payload);
      }
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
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
  const pipeName = `\\\\.\\pipe\\test-p10-${process.pid}-${Date.now()}`;
  const server = app.listen(pipeName);
  const request = createClient(pipeName);
  const results: TestResult[] = [];
  let no = 1;

  const check = (skenario: string, endpoint: string, expectedStatus: number, actualStatus: number, extraOk = true) => {
    results.push({
      no: no++,
      skenario,
      endpoint,
      expectedStatus,
      actualStatus,
      status: expectedStatus === actualStatus && extraOk ? "PASS" : "FAIL",
    });
  };

  const ts = Date.now();
  const emailMhs = `mhs.p10.${ts}@example.test`;
  const emailStaf = `staf.p10.${ts}@example.test`;
  const emailAdmin = `admin.p10.${ts}@example.test`;
  let absensiId: number | null = null;

  try {
    // 1. Register dengan role dari client ditolak (400)
    const rRoleInject = await request("POST", "/auth/register", {
      nama: "Percobaan Role",
      email: `inject.${ts}@example.test`,
      password: "password-kuat-123",
      role: "admin",
    });
    check("Register menyertakan role ditolak (400)", "POST /auth/register", 400, rRoleInject.status);

    // 2. Register akun mahasiswa (default role)
    const rRegMhs = await request("POST", "/auth/register", {
      nama: "Nabilla Mahasiswa",
      email: emailMhs,
      password: "password-kuat-123",
    });
    check("Register publik berhasil dengan role default mahasiswa", "POST /auth/register", 201, rRegMhs.status, rRegMhs.body?.data?.role === "mahasiswa");

    // Buat akun staf & admin (provisioning terpercaya di DB untuk pengujian role)
    await request("POST", "/auth/register", { nama: "Staf Absensi", email: emailStaf, password: "password-kuat-123" });
    await request("POST", "/auth/register", { nama: "Admin Absensi", email: emailAdmin, password: "password-kuat-123" });
    await prisma.pengguna.update({ where: { email: emailStaf }, data: { role: "staf" } });
    await prisma.pengguna.update({ where: { email: emailAdmin }, data: { role: "admin" } });

    // 3. Login masing-masing role & cek token terbit tanpa passwordHash
    const rLoginMhs = await request("POST", "/auth/login", { email: emailMhs, password: "password-kuat-123" });
    const rLoginStaf = await request("POST", "/auth/login", { email: emailStaf, password: "password-kuat-123" });
    const rLoginAdmin = await request("POST", "/auth/login", { email: emailAdmin, password: "password-kuat-123" });

    const tokenMhs: string = rLoginMhs.body?.data?.token ?? "";
    const tokenStaf: string = rLoginStaf.body?.data?.token ?? "";
    const tokenAdmin: string = rLoginAdmin.body?.data?.token ?? "";

    check("Login mahasiswa menerbitkan JWT tanpa passwordHash", "POST /auth/login", 200, rLoginMhs.status, Boolean(tokenMhs) && !rLoginMhs.body?.data?.passwordHash);
    check("Login admin menerbitkan JWT dengan role admin", "POST /auth/login", 200, rLoginAdmin.status, rLoginAdmin.body?.data?.role === "admin" && Boolean(tokenAdmin));

    // 4. Akses endpoint terlindungi tanpa token -> 401
    const rNoTok = await request("GET", "/protected/me");
    check("Akses /protected/me tanpa token ditolak (401)", "GET /protected/me", 401, rNoTok.status);

    // 5. Akses dengan token rusak / dimodifikasi -> 401
    const tamperedToken = tokenMhs.slice(0, -1) + (tokenMhs.endsWith("A") ? "B" : "A");
    const rBadTok = await request("GET", "/protected/me", undefined, tamperedToken);
    check("Akses dengan token dimodifikasi ditolak (401)", "GET /protected/me", 401, rBadTok.status);

    // 6. Akses dengan token kedaluwarsa -> 401
    const expiredToken = buatToken({ sub: rLoginMhs.body.data.id, role: "mahasiswa" }, "-10s");
    const rExpTok = await request("GET", "/protected/me", undefined, expiredToken);
    check("Akses dengan token kedaluwarsa ditolak (401)", "GET /protected/me", 401, rExpTok.status);

    // 7. Akses /protected/me dengan token valid -> 200
    const rMe = await request("GET", "/protected/me", undefined, tokenMhs);
    check("Akses /protected/me dengan token valid berhasil", "GET /protected/me", 200, rMe.status, rMe.body?.data?.email === emailMhs);

    // 8. Akses /protected/pengguna (khusus admin/dosen)
    const rPenggunaMhs = await request("GET", "/protected/pengguna", undefined, tokenMhs);
    check("Role mahasiswa ditolak akses /protected/pengguna (403)", "GET /protected/pengguna", 403, rPenggunaMhs.status);

    const rPenggunaAdmin = await request("GET", "/protected/pengguna", undefined, tokenAdmin);
    check("Role admin diizinkan akses /protected/pengguna (200)", "GET /protected/pengguna", 200, rPenggunaAdmin.status);

    // 9. Akses /protected/staf
    const rStafDeny = await request("GET", "/protected/staf", undefined, tokenMhs);
    const rStafAllow = await request("GET", "/protected/staf", undefined, tokenStaf);
    check("Role mahasiswa ditolak akses /protected/staf (403)", "GET /protected/staf", 403, rStafDeny.status);
    check("Role staf diizinkan akses /protected/staf (200)", "GET /protected/staf", 200, rStafAllow.status);

    // 10. Integrasi & Regresi Endpoint Absensi P8 dengan JWT & RBAC
    const rAbsNoTok = await request("GET", "/absensi");
    check("GET /absensi tanpa token ditolak (401)", "GET /absensi", 401, rAbsNoTok.status);

    const rCreateAbs = await request(
      "POST",
      "/absensi",
      {
        nim: "240160221029",
        nama: "Nabilla Natasya Putri",
        tanggal: "2026-11-16",
        status: "Hadir",
        keterangan: "Uji integrasi P10",
      },
      tokenMhs
    );
    absensiId = rCreateAbs.body?.data?.id ?? null;
    check("Mahasiswa terautentikasi dapat POST /absensi (201)", "POST /absensi", 201, rCreateAbs.status, absensiId !== null);

    const rPatchMhs = await request("PATCH", `/absensi/${absensiId}`, { status: "Izin" }, tokenMhs);
    check("Mahasiswa ditolak PATCH /absensi/:id (403)", "PATCH /absensi/:id", 403, rPatchMhs.status);

    const rPatchStaf = await request("PATCH", `/absensi/${absensiId}`, { status: "Izin" }, tokenStaf);
    check("Staf diizinkan PATCH /absensi/:id (200)", "PATCH /absensi/:id", 200, rPatchStaf.status);

    const rDelStaf = await request("DELETE", `/absensi/${absensiId}`, undefined, tokenStaf);
    check("Staf ditolak DELETE /absensi/:id (403)", "DELETE /absensi/:id", 403, rDelStaf.status);

    const rDelAdmin = await request("DELETE", `/absensi/${absensiId}`, undefined, tokenAdmin);
    check("Admin diizinkan DELETE /absensi/:id (204)", "DELETE /absensi/:id", 204, rDelAdmin.status);
    absensiId = null;

    // Publik /api/health tetap bisa diakses tanpa token
    const rHealth = await request("GET", "/api/health");
    check("Endpoint publik /api/health tetap dapat diakses tanpa token", "GET /api/health", 200, rHealth.status);

    await prisma.pengguna.deleteMany({ where: { email: { in: [emailMhs, emailStaf, emailAdmin] } } });
  } finally {
    if (absensiId !== null) {
      await prisma.absensi.deleteMany({ where: { id: absensiId } });
    }
    await prisma.$disconnect();
    server.close();
  }

  console.table(results);
  const failed = results.filter((r) => r.status === "FAIL");
  console.log(`Total P10: ${results.length}, PASS: ${results.length - failed.length}, FAIL: ${failed.length}`);
  if (failed.length > 0) process.exit(1);
}

run();

