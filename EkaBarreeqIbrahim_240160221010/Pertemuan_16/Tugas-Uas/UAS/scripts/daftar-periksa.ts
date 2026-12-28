/**
 * Pertemuan 16 — Daftar Periksa Verifikasi UAS (E-Warung Kampus)
 * Identitas: Eka Barreeq Ibrahim | NIM: 240160221010 | Kelas: SI-VA
 * Jalankan saat server aktif: node --experimental-strip-types scripts/daftar-periksa.ts http://localhost:3016
 */

import process from "node:process";

const alamatDasar = process.argv[2] ?? "http://localhost:3016";

type Butir = {
  nama: string;
  lulus: boolean;
  keterangan: string;
};

const ambil = async (path: string): Promise<Response> =>
  fetch(`${alamatDasar}${path}`, { signal: AbortSignal.timeout(5_000) });

const bacaObjek = async (response: Response): Promise<Record<string, unknown>> => {
  const data: unknown = await response.json();
  if (data === null || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("Body bukan objek JSON");
  }
  return data as Record<string, unknown>;
};

const periksa = async (nama: string, langkah: () => Promise<string>): Promise<Butir> => {
  try {
    const keterangan = await langkah();
    return { nama, lulus: true, keterangan };
  } catch (galat) {
    return { nama, lulus: false, keterangan: galat instanceof Error ? galat.message : "kegagalan tidak dikenal" };
  }
};

const butir: Butir[] = [];

butir.push(await periksa("GET /health", async () => {
  const res = await ambil("/health");
  const body = await bacaObjek(res);
  if (res.status !== 200) throw new Error(`status ${res.status}, seharusnya 200`);
  if (body.success !== true) throw new Error("properti success bukan true");
  return "status 200 dan success true";
}));

butir.push(await periksa("GET /ready", async () => {
  const res = await ambil("/ready");
  const body = await bacaObjek(res);
  if (res.status !== 200) throw new Error(`status ${res.status}, seharusnya 200`);
  if (body.success !== true) throw new Error("database/readiness belum siap");
  return "database dan layanan siap menerima trafik";
}));

butir.push(await periksa("GET /openapi.json", async () => {
  const res = await ambil("/openapi.json");
  const body = await bacaObjek(res);
  if (res.status !== 200) throw new Error(`status ${res.status}, seharusnya 200`);
  if (body.openapi !== "3.1.0") throw new Error("versi OpenAPI bukan 3.1.0");
  return "dokumen OpenAPI 3.1.0 tersedia";
}));

butir.push(await periksa("GET /api/menu", async () => {
  const res = await ambil("/api/menu");
  const body = await bacaObjek(res);
  if (res.status !== 200) throw new Error(`status ${res.status}, seharusnya 200`);
  if (!Array.isArray(body.data)) throw new Error("data bukan larik");
  return `daftar menu terbaca (${body.data.length} item)`;
}));

butir.push(await periksa("GET /api/menu/999999", async () => {
  const res = await ambil("/api/menu/999999");
  const body = await bacaObjek(res);
  if (res.status !== 404) throw new Error(`status ${res.status}, seharusnya 404`);
  if (body.code !== "NOT_FOUND") throw new Error(`code ${String(body.code)}, seharusnya NOT_FOUND`);
  return "404 NOT_FOUND konsisten";
}));

butir.push(await periksa("GET /tidak-ada", async () => {
  const res = await ambil("/tidak-ada");
  const body = await bacaObjek(res);
  const header = res.headers.get("x-request-id");
  if (res.status !== 404) throw new Error(`status ${res.status}, seharusnya 404`);
  if (typeof body.requestId !== "string" || body.requestId !== header) {
    throw new Error("requestId body tidak cocok dengan header X-Request-Id");
  }
  return "404 endpoint asing dan X-Request-Id cocok";
}));

for (const item of butir) {
  process.stdout.write(`${(item.lulus ? "LULUS" : "GAGAL").padEnd(5)} ${item.nama.padEnd(22)} ${item.keterangan}\n`);
}
const gagal = butir.filter((item) => !item.lulus).length;
process.stdout.write(`\n${butir.length - gagal} lulus, ${gagal} gagal dari ${butir.length} pemeriksaan\n`);
process.exitCode = gagal === 0 ? 0 : 1;
