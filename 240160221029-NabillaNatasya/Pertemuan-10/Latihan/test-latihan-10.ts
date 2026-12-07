/**
 * Latihan Individu Pertemuan 10 — Uji Role Ketiga (`staf`), Token Rusak/Kedaluwarsa, & Perbedaan 401 vs 403
 * Mahasiswa: Nabilla Natasya Putri (NIM: 240160221029)
 */

import http from "node:http";
import path from "node:path";

process.loadEnvFile(path.resolve(import.meta.dirname, "../tugas-jwt/.env"));
process.env.DATABASE_URL =
  `file:${path.resolve(import.meta.dirname, "../tugas-jwt/prisma/dev.db")}`;

const { app } = await import("../tugas-jwt/app.ts");
const { prisma } = await import("../tugas-jwt/client.ts");
const { buatToken } = await import("../tugas-jwt/src/service/token.service.ts");

interface Latihan10Result {
  no: number;
  skenario: string;
  expectedStatus: number;
  actualStatus: number;
  status: "PASS" | "FAIL";
}

function createClient(pipeName: string) {
  return function request(method: string, pathUrl: string, body?: unknown, token?: string): Promise<{ status: number; body: any }> {
    return new Promise((resolve, reject) => {
      const payload = body !== undefined ? JSON.stringify(body) : null;
      const headers: Record<string, string | number> = {};
      if (payload !== null) {
        headers["Content-Type"] = "application/json";
        headers["Content-Length"] = Buffer.byteLength(payload);
      }
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const req = http.request({ socketPath: pipeName, path: pathUrl, method, headers }, (res) => {
        let data = "";
        res.on("data", (c) => (data += c));
        res.on("end", () => {
          try {
            resolve({ status: res.statusCode ?? 500, body: JSON.parse(data) });
          } catch {
            resolve({ status: res.statusCode ?? 500, body: data });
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
  const pipeName = `\\\\.\\pipe\\latihan-p10-${process.pid}-${Date.now()}`;
  const server = app.listen(pipeName);
  const request = createClient(pipeName);
  const results: Latihan10Result[] = [];
  let no = 1;

  const check = (skenario: string, expectedStatus: number, actualStatus: number) => {
    results.push({ no: no++, skenario, expectedStatus, actualStatus, status: expectedStatus === actualStatus ? "PASS" : "FAIL" });
  };

  const ts = Date.now();
  const emailMhs = `lat10.mhs.${ts}@example.test`;
  const emailStaf = `lat10.staf.${ts}@example.test`;

  try {
    await request("POST", "/auth/register", { nama: "Mhs Lat10", email: emailMhs, password: "password-kuat-123" });
    await request("POST", "/auth/register", { nama: "Staf Lat10", email: emailStaf, password: "password-kuat-123" });
    await prisma.pengguna.update({ where: { email: emailStaf }, data: { role: "staf" } });

    const rLoginMhs = await request("POST", "/auth/login", { email: emailMhs, password: "password-kuat-123" });
    const rLoginStaf = await request("POST", "/auth/login", { email: emailStaf, password: "password-kuat-123" });

    const tokMhs: string = rLoginMhs.body?.data?.token ?? "";
    const tokStaf: string = rLoginStaf.body?.data?.token ?? "";

    check("Login role mahasiswa berhasil (200)", 200, rLoginMhs.status);
    check("Login role ketiga 'staf' berhasil (200)", 200, rLoginStaf.status);
    check("Akses /protected/staf tanpa token ditolak (401)", 401, (await request("GET", "/protected/staf")).status);
    check("Akses /protected/staf dengan token rusak ditolak (401)", 401, (await request("GET", "/protected/staf", undefined, tokStaf + "rusak")).status);
    check(
      "Akses /protected/staf dengan token kedaluwarsa ditolak (401)",
      401,
      (await request("GET", "/protected/staf", undefined, buatToken({ sub: rLoginStaf.body.data.id, role: "staf" }, "-5s"))).status
    );
    check("Akses /protected/staf oleh role mahasiswa ditolak (403)", 403, (await request("GET", "/protected/staf", undefined, tokMhs)).status);
    check("Akses /protected/staf oleh role ketiga 'staf' diizinkan (200)", 200, (await request("GET", "/protected/staf", undefined, tokStaf)).status);

    await prisma.pengguna.deleteMany({ where: { email: { in: [emailMhs, emailStaf] } } });
  } finally {
    await prisma.$disconnect();
    server.close();
  }

  console.table(results);
  const failed = results.filter((r) => r.status === "FAIL");
  console.log(`Total Latihan P10: ${results.length}, PASS: ${results.length - failed.length}, FAIL: ${failed.length}`);
  if (failed.length > 0) process.exit(1);
}

main();
