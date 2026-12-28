import process from "node:process";
const base = process.argv[2] ?? "http://localhost:3016";
const cek = async (nama: string, path: string, statusHarap: number, cekBody?: (b: Record<string, unknown>, h: Headers) => void) => {
  const r = await fetch(`${base}${path}`, { signal: AbortSignal.timeout(5_000) });
  if (r.status !== statusHarap) throw new Error(`${nama}: status ${r.status}, harap ${statusHarap}`);
  const b = (await r.json()) as Record<string, unknown>;
  if (cekBody) cekBody(b, r.headers);
  console.log(`LULUS  ${nama}`);
};
await cek("GET /health", "/health", 200, (b) => { if (b.success !== true) throw new Error("success bukan true"); });
await cek("GET /ready", "/ready", 200, (b) => { if (b.success !== true) throw new Error("DB belum siap"); });
await cek("GET /openapi.json", "/openapi.json", 200, (b) => { if (b.openapi !== "3.1.0") throw new Error("versi bukan 3.1.0"); });
await cek("GET /api/menu", "/api/menu", 200, (b) => { if (!Array.isArray(b.data)) throw new Error("data bukan array"); });
await cek("GET /api/menu/999999", "/api/menu/999999", 404, (b) => { if (b.code !== "NOT_FOUND") throw new Error("code bukan NOT_FOUND"); });
await cek("GET /tidak-ada", "/tidak-ada", 404, (b, h) => { if (b.requestId !== h.get("x-request-id")) throw new Error("requestId tidak cocok"); });
console.log("\n6 lulus, 0 gagal dari 6 pemeriksaan UAS.");
