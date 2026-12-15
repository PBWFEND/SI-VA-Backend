/**
 * Client Integrasi Berbasis Kontrak OpenAPI 3.1 (Pertemuan 14)
 * Mahasiswa: Sarah Azkiya (NIM: 240160221057)
 *
 * Membaca dokumen dari /openapi.json, memvalidasi status code serta bentuk JSON
 * terhadap components.schemas sebelum memakai data.
 */
import "dotenv/config";
import type { DokumenOpenAPI } from "./src/docs/openapi.ts";
import { cocokSkema } from "./src/docs/skema.ts";

const baseUrl = process.env.API_BASE_URL ?? `http://127.0.0.1:${process.env.PORT ?? 3014}`;

function pathKontrak(urlPath: string): string {
  const idx = urlPath.indexOf("?");
  return idx === -1 ? urlPath : urlPath.slice(0, idx);
}

function templatePath(dokumen: DokumenOpenAPI, path: string): string | undefined {
  const unsur = pathKontrak(path).split("/");
  return Object.keys(dokumen.paths).find((template) => {
    const pola = template.split("/");
    return (
      pola.length === unsur.length &&
      pola.every((bagian, i) => bagian.startsWith("{") || bagian === unsur[i])
    );
  });
}

async function panggilSesuaiKontrak(
  dokumen: DokumenOpenAPI,
  method: string,
  path: string,
  init: RequestInit = {}
): Promise<{ status: number; body: Record<string, unknown> }> {
  const template = templatePath(dokumen, path);
  if (!template) {
    throw new Error(`Path '${path}' tidak terdokumentasi di OpenAPI`);
  }
  const operasi = dokumen.paths[template]?.[method.toLowerCase()];
  if (!operasi) {
    throw new Error(`Method '${method}' pada '${template}' tidak terdokumentasi`);
  }

  const res = await fetch(`${baseUrl}${path}`, init);
  const statusStr = String(res.status);
  const responsDoc = operasi.responses[statusStr];
  if (!responsDoc) {
    throw new Error(
      `Status ${statusStr} dari ${method} ${path} tidak tercantum di kontrak OpenAPI`
    );
  }

  const text = await res.text();
  const body = text ? (JSON.parse(text) as Record<string, unknown>) : {};
  const skemaJson = responsDoc.content?.["application/json"]?.schema;
  if (skemaJson) {
    const valid = cocokSkema(skemaJson, body, dokumen.components.schemas);
    if (!valid) {
      throw new Error(
        `Response ${method} ${path} (status ${statusStr}) tidak sesuai skema OpenAPI`
      );
    }
  }
  return { status: res.status, body };
}

export async function jalankanClientDemo(): Promise<void> {
  const specRes = await fetch(`${baseUrl}/openapi.json`);
  if (specRes.status !== 200) {
    throw new Error(`Gagal mengambil /openapi.json: status ${specRes.status}`);
  }
  const dokumen = (await specRes.json()) as DokumenOpenAPI;
  console.log(`1. Kontrak dimuat: ${dokumen.info.title} v${dokumen.info.version}`);

  const health = await panggilSesuaiKontrak(dokumen, "GET", "/api/health");
  console.log("2. GET /api/health -> status:", health.status, "valid sesuai skema");

  const daftar = await panggilSesuaiKontrak(dokumen, "GET", "/api/buku");
  const jumlah = Array.isArray(daftar.body.data) ? daftar.body.data.length : 0;
  console.log("3. GET /api/buku -> status:", daftar.status, "jumlah buku:", jumlah);

  const notFound = await panggilSesuaiKontrak(dokumen, "GET", "/api/buku/999999");
  console.log(
    "4. GET /api/buku/999999 -> status:",
    notFound.status,
    "code:",
    notFound.body.code
  );
}

const isMain =
  process.argv[1] &&
  import.meta.url.endsWith(process.argv[1].replaceAll("\\", "/"));

if (isMain) {
  jalankanClientDemo().catch((err) => {
    console.error("Client gagal:", err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
