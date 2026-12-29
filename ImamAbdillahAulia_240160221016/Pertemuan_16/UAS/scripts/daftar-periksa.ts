/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

import process from "node:process";

const alamatDasar = process.argv[2] ?? "http://localhost:3016";

type Butir = { nama: string; lulus: boolean; keterangan: string };
const ambil = (path: string) => fetch(`${alamatDasar}${path}`, { signal: AbortSignal.timeout(5_000) });

const periksa = async (nama: string, fn: () => Promise<string>): Promise<Butir> => {
  try {
    return { nama, lulus: true, keterangan: await fn() };
  } catch (err) {
    return { nama, lulus: false, keterangan: err instanceof Error ? err.message : "gagal" };
  }
};

const hasil: Butir[] = [];

hasil.push(await periksa("GET /health", async () => {
  const res = await ambil("/health");
  const body = (await res.json()) as Record<string, unknown>;
  if (res.status !== 200 || body.success !== true) throw new Error(`status ${res.status}`);
  return "status 200 dan success true";
}));

hasil.push(await periksa("GET /ready", async () => {
  const res = await ambil("/ready");
  if (res.status !== 200) throw new Error(`status ${res.status}`);
  return "database siap";
}));

hasil.push(await periksa("GET /openapi.json", async () => {
  const res = await ambil("/openapi.json");
  const body = (await res.json()) as Record<string, unknown>;
  if (res.status !== 200 || body.openapi !== "3.1.0") throw new Error("bukan OpenAPI 3.1.0");
  return "OpenAPI 3.1.0 tersedia";
}));

hasil.push(await periksa("GET /api/alat", async () => {
  const res = await ambil("/api/alat");
  const body = (await res.json()) as { data?: unknown[] };
  if (res.status !== 200 || !Array.isArray(body.data)) throw new Error("respon tidak sesuai");
  return `daftar alat terbaca (${body.data.length} item)`;
}));

hasil.push(await periksa("GET /api/alat/999999", async () => {
  const res = await ambil("/api/alat/999999");
  const body = (await res.json()) as Record<string, unknown>;
  if (res.status !== 404 || body.code !== "NOT_FOUND") throw new Error(`status ${res.status}`);
  return "404 NOT_FOUND konsisten";
}));

for (const item of hasil) {
  process.stdout.write(`${(item.lulus ? "LULUS" : "GAGAL").padEnd(5)} ${item.nama.padEnd(20)} ${item.keterangan}\n`);
}
const gagal = hasil.filter((h) => !h.lulus).length;
process.exitCode = gagal === 0 ? 0 : 1;
