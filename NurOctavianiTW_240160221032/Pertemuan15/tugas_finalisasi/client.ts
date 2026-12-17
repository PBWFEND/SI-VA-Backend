import "dotenv/config";
import assert from "node:assert/strict";
import { dokumenOpenAPI } from "./src/docs/openapi.ts";
import { cocokSkema, type Skema } from "./src/docs/skema.ts";

const baseUrl = (process.env.BASE_URL ?? `http://localhost:${process.env.PORT ?? 3015}`).replace(/\/$/, "");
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
    const nama = responsSpec.$ref.slice("#/components/responses/".length);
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
  if (!template) throw new Error(`Path ${method} ${urlPath} tidak ada di OpenAPI`);
  const operasi = dokumenOpenAPI.paths[template]?.[method.toLowerCase()];
  if (!operasi) throw new Error(`Operasi ${method} ${template} tidak ada di OpenAPI`);

  const res = await fetch(`${baseUrl}${urlPath}`, opts);
  const responsDoc = operasi.responses[String(res.status)];
  if (!responsDoc) {
    throw new Error(`Status ${res.status} dari ${method} ${urlPath} tidak terdokumentasi`);
  }

  const body = (await res.json()) as Record<string, unknown>;
  const skema = selesaikanRespons(
    responsDoc as { $ref?: string; content?: { "application/json": { schema: Skema } } }
  );
  if (skema) {
    assert.ok(cocokSkema(skema, body, dokumenOpenAPI.components.schemas));
  }
  return { status: res.status, body };
};

const jalankan = async () => {
  const liveness = await panggilSesuaiKontrak("GET", "/health");
  const readiness = await panggilSesuaiKontrak("GET", "/ready");
  console.log(`[1] GET /health -> ${liveness.status}`);
  console.log(`[2] GET /ready -> ${readiness.status}`);

  const suffix = Date.now().toString().slice(-8);
  const email = `p15_${suffix}@perpus.test`;
  const reg = await panggilSesuaiKontrak("POST", "/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nim: `2403${suffix}`, nama: "Uji P15", email, password: "password-kuat-123" }),
  });
  console.log(`[3] POST /auth/register -> ${reg.status}`);
};

await jalankan();
