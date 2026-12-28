/**
 * Pertemuan 14 — Client Integrasi Berbasis Kontrak OpenAPI
 * Identitas: Eka Barreeq Ibrahim | NIM: 240160221010 | Kelas: SI-VA
 */

import { dokumenOpenAPI } from "./src/docs/openapi.ts";
import { cocokSkema } from "./src/docs/skema.ts";

const baseUrl = process.env.API_BASE_URL ?? "http://localhost:3014";

const pathKontrak = (path: string): string => path.split("?")[0] ?? path;

const templatePath = (path: string): string | undefined => {
  const unsur = pathKontrak(path).split("/");
  return Object.keys(dokumenOpenAPI.paths).find((template) => {
    const pola = template.split("/");
    return pola.length === unsur.length && pola.every((bagian, i) => bagian.startsWith("{") || bagian === unsur[i]);
  });
};

const panggilBerKontrak = async (method: string, path: string, body?: unknown) => {
  const template = templatePath(path);
  if (!template) throw new Error(`Path ${path} tidak ada di dokumen OpenAPI`);
  const operasi = dokumenOpenAPI.paths[template]?.[method.toLowerCase()];
  if (!operasi) throw new Error(`Operasi ${method} ${template} tidak ada di dokumen OpenAPI`);

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: body !== undefined ? { "Content-Type": "application/json" } : {},
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const definisiRespons = operasi.responses[String(response.status)];
  if (!definisiRespons) {
    throw new Error(`Status ${response.status} pada ${method} ${path} tidak terdokumentasi`);
  }

  const teks = await response.text();
  const data: unknown = teks === "" ? undefined : (JSON.parse(teks) as unknown);
  const skema = definisiRespons.content?.["application/json"]?.schema;
  if (skema && !cocokSkema(skema, data, dokumenOpenAPI.components.schemas)) {
    throw new Error(`Body response ${method} ${path} (${response.status}) tidak sesuai skema`);
  }

  console.log(`[OK] ${method} ${path} -> ${response.status} (sesuai kontrak OpenAPI)`);
  return { status: response.status, data };
};

const main = async () => {
  await panggilBerKontrak("GET", "/health");
  const dibuat = await panggilBerKontrak("POST", "/api/menu", {
    nama: `Nasi Uduk ${Date.now()}`,
    kategori: "Makanan",
    harga: 14000,
    stok: 10,
    deskripsi: "Uji integrasi client berbasis kontrak",
  });
  await panggilBerKontrak("GET", "/api/menu?minStok=1");
  const id = (dibuat.data as { data: { id: number } }).data.id;
  await panggilBerKontrak("GET", `/api/menu/${id}`);
  await panggilBerKontrak("GET", "/api/menu/999999");
  await panggilBerKontrak("DELETE", `/api/menu/${id}`);
  console.log("Seluruh request client lulus verifikasi kontrak OpenAPI 3.1.");
};

main().catch((err) => {
  console.error("[GAGAL]", err instanceof Error ? err.message : err);
  process.exit(1);
});