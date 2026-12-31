import assert from "node:assert/strict";
import { dokumenOpenAPI } from "./src/docs/openapi.ts";
import { cocokSkema } from "./src/docs/skema.ts";

const baseUrl = process.env.API_BASE_URL?.trim() || "http://127.0.0.1:3014";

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

const verifikasiKontrak = (
  method: string,
  urlPath: string,
  status: number,
  body: unknown,
  namaSkema?: string,
): void => {
  const tpl = templatePath(urlPath);
  assert.ok(tpl !== undefined, `Template OpenAPI tidak ditemukan untuk ${urlPath}`);
  const op = dokumenOpenAPI.paths[tpl]?.[method.toLowerCase()];
  assert.ok(op !== undefined, `Operasi ${method.toUpperCase()} ${tpl} tidak ada di OpenAPI`);
  assert.ok(
    Object.prototype.hasOwnProperty.call(op.responses, String(status)),
    `Status ${status} tidak terdokumentasi untuk ${method.toUpperCase()} ${tpl}`,
  );
  if (namaSkema !== undefined) {
    const valid = cocokSkema(
      { $ref: `#/components/schemas/${namaSkema}` },
      body,
      dokumenOpenAPI.components.schemas,
    );
    assert.ok(valid, `Response body ${method.toUpperCase()} ${urlPath} tidak sesuai skema ${namaSkema}`);
  }
};

async function run() {
  // 1. Cek /api/health
  const resHealth = await fetch(`${baseUrl}/api/health`);
  const bodyHealth = await resHealth.json();
  verifikasiKontrak("GET", "/api/health", resHealth.status, bodyHealth, "ResponsApiHealth");
  console.log("[client] OK GET /api/health ->", resHealth.status);

  // 2. Cek /openapi.json
  const resSpec = await fetch(`${baseUrl}/openapi.json`);
  const spec = (await resSpec.json()) as { openapi?: string };
  assert.equal(resSpec.status, 200);
  assert.equal(spec.openapi, "3.1.0");
  console.log("[client] OK GET /openapi.json -> OpenAPI", spec.openapi);

  // 3. Cek akses endpoint terlindungi tanpa token (harus 401 sesuai kontrak)
  const resUnauth = await fetch(`${baseUrl}/anggota`);
  const bodyUnauth = await resUnauth.json();
  verifikasiKontrak("GET", "/anggota", resUnauth.status, bodyUnauth, "ResponsError");
  console.log("[client] OK GET /anggota tanpa token ->", resUnauth.status);

  // 4. Register akun demo unik (menguji kontrak POST /auth/register)
  const emailUnik = `client-${Date.now()}@organisasi.test`;
  const demoPassword = `Demo!${Date.now()}`;
  const resReg = await fetch(`${baseUrl}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      nama: "Client Contract Checker",
      email: emailUnik,
      password: demoPassword,
    }),
  });
  const bodyReg = await resReg.json();
  verifikasiKontrak("POST", "/auth/register", resReg.status, bodyReg, "ResponsPengguna");
  console.log("[client] OK POST /auth/register ->", resReg.status);

  // 5. Login & ambil JWT token
  const resLogin = await fetch(`${baseUrl}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: emailUnik, password: demoPassword }),
  });
  const bodyLogin = (await resLogin.json()) as { data?: { token?: string } };
  verifikasiKontrak("POST", "/auth/login", resLogin.status, bodyLogin, "ResponsLogin");
  const token = bodyLogin.data?.token;
  assert.ok(typeof token === "string" && token.length > 0);
  console.log("[client] OK POST /auth/login ->", resLogin.status);

  // 6. Panggil GET /anggota & GET /absensi/rekap memakai Bearer token
  const resAnggota = await fetch(`${baseUrl}/anggota`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const bodyAnggota = await resAnggota.json();
  verifikasiKontrak("GET", "/anggota", resAnggota.status, bodyAnggota, "ResponsDaftarAnggota");
  console.log("[client] OK GET /anggota (dengan token) ->", resAnggota.status);

  const resRekap = await fetch(`${baseUrl}/absensi/rekap`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const bodyRekap = await resRekap.json();
  verifikasiKontrak("GET", "/absensi/rekap", resRekap.status, bodyRekap, "ResponsRekap");
  console.log("[client] OK GET /absensi/rekap (dengan token) ->", resRekap.status);
}

run().catch((err) => {
  console.error("[client] Gagal:", err);
  process.exit(1);
});
