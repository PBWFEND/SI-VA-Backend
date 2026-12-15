import "dotenv/config";
import type { DokumenOpenAPI } from "./src/docs/openapi.ts";
import { cocokSkema } from "./src/docs/skema.ts";

const baseUrl = process.env.API_BASE_URL ?? `http://127.0.0.1:${process.env.PORT ?? 3016}`;

function pathKontrak(urlPath: string): string {
  const i = urlPath.indexOf("?");
  return i === -1 ? urlPath : urlPath.slice(0, i);
}

function templatePath(dokumen: DokumenOpenAPI, path: string): string | undefined {
  const seg = pathKontrak(path).split("/");
  return Object.keys(dokumen.paths).find((tpl) => {
    const pola = tpl.split("/");
    return pola.length === seg.length && pola.every((p, idx) => p.startsWith("{") || p === seg[idx]);
  });
}

async function callContract(
  dokumen: DokumenOpenAPI,
  method: string,
  path: string,
  init: RequestInit = {}
) {
  const tpl = templatePath(dokumen, path);
  if (!tpl) throw new Error(`Path ${path} tidak ada di OpenAPI`);
  const op = dokumen.paths[tpl]?.[method.toLowerCase()];
  if (!op) throw new Error(`Method ${method} ${tpl} tidak ada di OpenAPI`);

  const res = await fetch(`${baseUrl}${path}`, init);
  const respDoc = op.responses[String(res.status)];
  if (!respDoc) throw new Error(`Status ${res.status} untuk ${method} ${path} tidak terdokumentasi`);

  const text = await res.text();
  const body = text ? (JSON.parse(text) as Record<string, unknown>) : {};
  const skema = respDoc.content?.["application/json"]?.schema;
  if (skema && !cocokSkema(skema, body, dokumen.components.schemas)) {
    throw new Error(`Response ${method} ${path} (${res.status}) melanggar kontrak skema`);
  }
  return { status: res.status, body };
}

async function main() {
  const specRes = await fetch(`${baseUrl}/openapi.json`);
  const dokumen = (await specRes.json()) as DokumenOpenAPI;
  console.log(`Kontrak aktif: ${dokumen.info.title} v${dokumen.info.version}`);

  const h = await callContract(dokumen, "GET", "/health");
  console.log("GET /health ->", h.status);

  const r = await callContract(dokumen, "GET", "/ready");
  console.log("GET /ready ->", r.status);

  const b = await callContract(dokumen, "GET", "/api/buku");
  console.log("GET /api/buku ->", b.status, "jumlah:", Array.isArray(b.body.data) ? b.body.data.length : 0);

  const nf = await callContract(dokumen, "GET", "/api/buku/999999");
  console.log("GET /api/buku/999999 ->", nf.status, "code:", nf.body.code);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
