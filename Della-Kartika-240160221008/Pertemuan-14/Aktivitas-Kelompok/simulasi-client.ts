/**
 * Contoh / Simulasi Client Sederhana (Aktivitas Kelompok Pertemuan 14).
 * Dibangun murni membaca kontrak JSON `openapi-absensi-kelompok.json` tanpa
 * mengimpor kode backend secara langsung.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

type OpenAPIContract = {
  openapi: string;
  servers: Array<{ url: string }>;
  paths: Record<string, Record<string, { responses: Record<string, unknown> }>>;
};

const dirSaatIni = path.dirname(fileURLToPath(import.meta.url));
const kontrakPath = path.join(dirSaatIni, "openapi-absensi-kelompok.json");
const kontrak = JSON.parse(fs.readFileSync(kontrakPath, "utf8")) as OpenAPIContract;

const baseUrl = process.env.API_BASE_URL ?? kontrak.servers[0]?.url ?? "http://localhost:3015";

function cekStatusSesuaiKontrak(template: string, method: string, status: number): void {
  const operasi = kontrak.paths[template]?.[method.toLowerCase()];
  if (!operasi) {
    throw new Error(`Operasi ${method} ${template} tidak terdaftar di kontrak`);
  }
  const statusTerdokumentasi = Object.keys(operasi.responses).map(Number);
  if (!statusTerdokumentasi.includes(status)) {
    throw new Error(`Status ${status} untuk ${method} ${template} di luar kontrak`);
  }
}

async function jalankanSimulasiClient(): Promise<void> {
  process.stdout.write(`Membaca kontrak ${kontrak.openapi} (baseUrl: ${baseUrl})\n`);

  // 1. Cek health
  const healthRes = await fetch(`${baseUrl}/health`);
  cekStatusSesuaiKontrak("/health", "GET", healthRes.status);
  const healthBody = (await healthRes.json()) as { success: boolean; data: { status: string } };
  process.stdout.write(`1. GET /health -> status ${healthRes.status}, ok=${healthBody.success}\n`);

  // 2. Ambil daftar absensi dengan filter status
  const listRes = await fetch(`${baseUrl}/api/absensi?status=Hadir`);
  cekStatusSesuaiKontrak("/api/absensi", "GET", listRes.status);
  const listBody = (await listRes.json()) as { success: boolean; data: Array<{ id: number }> };
  process.stdout.write(
    `2. GET /api/absensi?status=Hadir -> status ${listRes.status}, jumlah=${listBody.data.length}\n`
  );

  // 3. Uji error 404 pada /api/absensi/{id}
  const missingRes = await fetch(`${baseUrl}/api/absensi/999999`);
  cekStatusSesuaiKontrak("/api/absensi/{id}", "GET", missingRes.status);
  const missingBody = (await missingRes.json()) as { success: boolean; code: string };
  process.stdout.write(
    `3. GET /api/absensi/999999 -> status ${missingRes.status}, code=${missingBody.code}\n`
  );
}

try {
  await jalankanSimulasiClient();
} catch (error) {
  const pesan = error instanceof Error ? error.message : String(error);
  process.stderr.write(`Simulasi client gagal: ${pesan}\n`);
  process.exitCode = 1;
}
