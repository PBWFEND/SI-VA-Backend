import "dotenv/config";
import assert from "node:assert/strict";
import { dokumenOpenAPI } from "./src/docs/openapi.ts";
import { cocokSkema, type Skema } from "./src/docs/skema.ts";

const baseUrl = (process.env.BASE_URL ?? `http://localhost:${process.env.PORT ?? 3014}`).replace(/\/$/, "");

const pathKontrak = (urlPath: string): string => urlPath.split("?")[0] ?? urlPath;

const templatePath = (urlPath: string): string | undefined => {
  const unsur = pathKontrak(urlPath).split("/");
  return Object.keys(dokumenOpenAPI.paths).find((template) => {
    const pola = template.split("/");
    return (
      pola.length === unsur.length &&
      pola.every((bagian, idx) => bagian.startsWith("{") || bagian === unsur[idx])
    );
  });
};

const selesaikanRespons = (
  responsSpec: { $ref?: string; content?: { "application/json": { schema: Skema } } }
): Skema | undefined => {
  if (responsSpec.$ref) {
    const prefix = "#/components/responses/";
    const nama = responsSpec.$ref.slice(prefix.length);
    return dokumenOpenAPI.components.responses[nama]?.content?.["application/json"]?.schema;
  }
  return responsSpec.content?.["application/json"]?.schema;
};

const panggilSesuaiKontrak = async (
  method: string,
  urlPath: string,
  opts: RequestInit = {}
): Promise<{ status: number; body: Record<string, unknown> }> => {
  const template = templatePath(urlPath);
  if (!template) {
    throw new Error(`Path ${method} ${urlPath} tidak ditemukan pada dokumen OpenAPI`);
  }
  const operasi = dokumenOpenAPI.paths[template]?.[method.toLowerCase()];
  if (!operasi) {
    throw new Error(`Operasi ${method} ${template} tidak terdokumentasi di OpenAPI`);
  }

  const res = await fetch(`${baseUrl}${urlPath}`, opts);
  const statusKey = String(res.status);
  const responsDoc = operasi.responses[statusKey];
  if (!responsDoc) {
    throw new Error(
      `Status ${statusKey} dari ${method} ${urlPath} tidak terdokumentasi pada OpenAPI`
    );
  }

  const body = (await res.json()) as Record<string, unknown>;
  const skema = selesaikanRespons(
    responsDoc as { $ref?: string; content?: { "application/json": { schema: Skema } } }
  );
  if (skema) {
    const valid = cocokSkema(skema, body, dokumenOpenAPI.components.schemas);
    assert.ok(valid, `Response ${method} ${urlPath} (${statusKey}) tidak sesuai skema OpenAPI`);
  }

  return { status: res.status, body };
};

const jalankanClient = async () => {
  console.log(`Menjalankan contract client ke ${baseUrl}...`);

  // 1. Ambil dan verifikasi /openapi.json dari server
  const docRes = await fetch(`${baseUrl}/openapi.json`);
  assert.equal(docRes.status, 200);
  assert.equal(docRes.headers.get("cache-control"), "no-store");
  const docJson = (await docRes.json()) as { openapi: string; info: { title: string } };
  console.log(`[1] GET /openapi.json -> 200 (${docJson.openapi}, ${docJson.info.title})`);

  // 2. Cek /api/health berbasis kontrak
  const health = await panggilSesuaiKontrak("GET", "/api/health");
  console.log(`[2] GET /api/health -> ${health.status} | requestId=${health.body.requestId}`);

  // 3. Register akun unik lalu Login berbasis kontrak
  const suffix = Date.now().toString().slice(-8);
  const email = `client_${suffix}@perpus.test`;
  const nim = `2402${suffix}`;
  const password = "password-kuat-123";

  const reg = await panggilSesuaiKontrak("POST", "/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nim, nama: "Client Kontrak Uji", email, password }),
  });
  console.log(`[3] POST /auth/register -> ${reg.status} | role=${(reg.body.data as { role: string }).role}`);

  const login = await panggilSesuaiKontrak("POST", "/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const token = (login.body.data as { token: string }).token;
  console.log(`[4] POST /auth/login -> ${login.status} | token diterima & tervalidasi`);

  // 4. GET /buku dan kasus negatif GET /buku/999999 berbasis kontrak
  const bukuList = await panggilSesuaiKontrak("GET", "/buku?judul=clean", {
    headers: { Authorization: `Bearer ${token}` },
  });
  console.log(`[5] GET /buku?judul=clean -> ${bukuList.status} | total=${bukuList.body.total}`);

  const bukuMissing = await panggilSesuaiKontrak("GET", "/buku/999999", {
    headers: { Authorization: `Bearer ${token}` },
  });
  console.log(`[6] GET /buku/999999 -> ${bukuMissing.status} | code=${bukuMissing.body.code}`);

  console.log("Semua request client lulus verifikasi kontrak OpenAPI 3.1.");
};

await jalankanClient();
