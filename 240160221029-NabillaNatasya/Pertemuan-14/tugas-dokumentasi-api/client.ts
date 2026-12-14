/**
 * Pertemuan 14 — Client integrasi API berbasis kontrak OpenAPI 3.1.0.
 * Membaca spesifikasi dari GET /openapi.json, memeriksa status HTTP terdokumentasi,
 * dan memvalidasi payload respons menggunakan cocokSkema() sebelum data dipakai.
 */

import { pathToFileURL } from "node:url";
import { cocokSkema, type DokumenOpenAPI, type SkemaOpenAPI } from "./src/docs/skema.ts";

export interface HttpResponseClient {
  status: number;
  headers: Record<string, string>;
  json: unknown;
}

export type TransportClient = (
  method: string,
  pathDenganQuery: string,
  body?: unknown,
  headers?: Record<string, string>
) => Promise<HttpResponseClient>;

export const buatFetchTransport = (baseUrl: string): TransportClient => {
  return async (method, pathDenganQuery, body, headers = {}) => {
    const res = await fetch(`${baseUrl}${pathDenganQuery}`, {
      method,
      headers: {
        ...(body !== undefined ? { "content-type": "application/json" } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    const normHeaders: Record<string, string> = {};
    res.headers.forEach((v, k) => {
      normHeaders[k.toLowerCase()] = v;
    });
    let json: unknown = null;
    if (text.trim().length > 0) {
      json = JSON.parse(text);
    }
    return { status: res.status, headers: normHeaders, json };
  };
};

/** Memetakan path konkret seperti /absensi/12 atau /absensi?status=hadir ke template path OpenAPI. */
export const templatePath = (pathDenganQuery: string): string => {
  const tanpaQuery = pathDenganQuery.split("?")[0] ?? pathDenganQuery;
  return tanpaQuery.replace(/\/\d+(?=\/|$)/g, "/{id}");
};

export const ambilSpesifikasiRespons = (
  dokumen: DokumenOpenAPI,
  method: string,
  pathDenganQuery: string,
  status: number
): { skema?: SkemaOpenAPI } => {
  const tmpl = templatePath(pathDenganQuery);
  const pathItem = dokumen.paths[tmpl];
  if (!pathItem) {
    throw new Error(`Path ${tmpl} tidak terdaftar dalam dokumen OpenAPI`);
  }
  const op = pathItem[method.toLowerCase()] as
    | { responses?: Record<string, { $ref?: string; content?: { "application/json"?: { schema?: SkemaOpenAPI } } }> }
    | undefined;
  if (!op?.responses) {
    throw new Error(`Operasi ${method.toUpperCase()} ${tmpl} tidak terdokumentasi di OpenAPI`);
  }

  const resp = op.responses[String(status)];
  if (!resp) {
    throw new Error(
      `Status ${status} untuk ${method.toUpperCase()} ${tmpl} tidak terdokumentasi (status valid: ${Object.keys(op.responses).join(", ")})`
    );
  }

  if (resp.$ref) {
    const nama = resp.$ref.replace("#/components/responses/", "");
    const komponen = dokumen.components?.responses?.[nama] as
      | { content?: { "application/json"?: { schema?: SkemaOpenAPI } } }
      | undefined;
    return { skema: komponen?.content?.["application/json"]?.schema };
  }

  return { skema: resp.content?.["application/json"]?.schema };
};

export const pastikanStatus = (
  dokumen: DokumenOpenAPI,
  method: string,
  pathDenganQuery: string,
  statusAktual: number,
  statusDiharapkan: number
) => {
  ambilSpesifikasiRespons(dokumen, method, pathDenganQuery, statusDiharapkan);
  if (statusAktual !== statusDiharapkan) {
    throw new Error(
      `${method.toUpperCase()} ${pathDenganQuery} mengembalikan status ${statusAktual}, diharapkan ${statusDiharapkan}`
    );
  }
};

export const pastikanSkema = (
  dokumen: DokumenOpenAPI,
  method: string,
  pathDenganQuery: string,
  status: number,
  payload: unknown
) => {
  const { skema } = ambilSpesifikasiRespons(dokumen, method, pathDenganQuery, status);
  if (!skema) return;

  const masalah = cocokSkema(payload, skema, dokumen);
  if (masalah.length > 0) {
    throw new Error(
      `Respons ${method.toUpperCase()} ${pathDenganQuery} (${status}) melanggar skema OpenAPI:\n- ${masalah.join("\n- ")}`
    );
  }
};

export const jalankanSkenarioClient = async (transport: TransportClient) => {
  // 1. Ambil spesifikasi OpenAPI langsung dari server
  const specRes = await transport("GET", "/openapi.json");
  if (specRes.status !== 200) {
    throw new Error(`Gagal mengambil /openapi.json (status ${specRes.status})`);
  }
  const dokumen = specRes.json as DokumenOpenAPI;
  console.log(`1. Spesifikasi OpenAPI ${dokumen.openapi} dimuat: ${dokumen.info.title} v${dokumen.info.version}`);

  // 2. Uji GET /api/health
  const healthRes = await transport("GET", "/api/health");
  pastikanStatus(dokumen, "GET", "/api/health", healthRes.status, 200);
  pastikanSkema(dokumen, "GET", "/api/health", 200, healthRes.json);
  console.log("2. GET /api/health -> 200 OK (sesuai skema ResponsSehat)");

  // 3. Register akun unik untuk uji alur client end-to-end
  const stempel = Date.now();
  const emailUji = `client.${stempel}@example.com`;
  const nimUji = String(240160000000 + (stempel % 900000));
  const passwordUji = "PasswordClient123";

  const regRes = await transport("POST", "/auth/register", {
    nama: "Nabilla Natasya Client",
    nim: nimUji,
    email: emailUji,
    password: passwordUji,
  });
  pastikanStatus(dokumen, "POST", "/auth/register", regRes.status, 201);
  pastikanSkema(dokumen, "POST", "/auth/register", 201, regRes.json);
  console.log("3. POST /auth/register -> 201 Created (sesuai skema ResponsRegister)");

  // 4. Login dan validasi token JWT
  const loginRes = await transport("POST", "/auth/login", {
    email: emailUji,
    password: passwordUji,
  });
  pastikanStatus(dokumen, "POST", "/auth/login", loginRes.status, 200);
  pastikanSkema(dokumen, "POST", "/auth/login", 200, loginRes.json);
  const token = ((loginRes.json as Record<string, unknown>)["data"] as Record<string, unknown>)["token"] as string;
  const authHeader = { authorization: `Bearer ${token}` };
  console.log("4. POST /auth/login -> 200 OK (token JWT terverifikasi skema ResponsLogin)");

  // 5. GET /protected/me
  const meRes = await transport("GET", "/protected/me", undefined, authHeader);
  pastikanStatus(dokumen, "GET", "/protected/me", meRes.status, 200);
  pastikanSkema(dokumen, "GET", "/protected/me", 200, meRes.json);
  console.log("5. GET /protected/me -> 200 OK (sesuai skema ResponsProfil)");

  // 6. POST /absensi
  const createRes = await transport(
    "POST",
    "/absensi",
    {
      nim: nimUji,
      nama: "Nabilla Natasya Putri",
      tanggal: "2026-12-04",
      status: "Hadir",
      keterangan: "Verifikasi integrasi OpenAPI client",
    },
    authHeader
  );
  pastikanStatus(dokumen, "POST", "/absensi", createRes.status, 201);
  pastikanSkema(dokumen, "POST", "/absensi", 201, createRes.json);
  const absensiId = ((createRes.json as Record<string, unknown>)["data"] as Record<string, unknown>)["id"] as number;
  console.log(`6. POST /absensi -> 201 Created (id=${absensiId}, sesuai skema ResponsAbsensi)`);

  // 7. GET /absensi?status=hadir
  const listRes = await transport("GET", "/absensi?status=hadir", undefined, authHeader);
  pastikanStatus(dokumen, "GET", "/absensi?status=hadir", listRes.status, 200);
  pastikanSkema(dokumen, "GET", "/absensi?status=hadir", 200, listRes.json);
  console.log("7. GET /absensi?status=hadir -> 200 OK (sesuai skema ResponsDaftarAbsensi)");

  // 8. GET /absensi/{id}
  const detailRes = await transport("GET", `/absensi/${absensiId}`, undefined, authHeader);
  pastikanStatus(dokumen, "GET", `/absensi/${absensiId}`, detailRes.status, 200);
  pastikanSkema(dokumen, "GET", `/absensi/${absensiId}`, 200, detailRes.json);
  console.log(`8. GET /absensi/${absensiId} -> 200 OK (sesuai skema ResponsAbsensi)`);

  // 9. GET /absensi/999999 -> Uji kontrak error 404 ResponsError + requestId
  const notFoundRes = await transport("GET", "/absensi/999999", undefined, authHeader);
  pastikanStatus(dokumen, "GET", "/absensi/999999", notFoundRes.status, 404);
  pastikanSkema(dokumen, "GET", "/absensi/999999", 404, notFoundRes.json);
  const errBody = notFoundRes.json as Record<string, unknown>;
  if (notFoundRes.headers["x-request-id"] !== errBody["requestId"]) {
    throw new Error("Header X-Request-Id tidak cocok dengan body.requestId");
  }
  console.log(`9. GET /absensi/999999 -> 404 NOT_FOUND tervalidasi skema ResponsError (requestId=${errBody["requestId"]})`);

  return { absensiId, emailUji };
};

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const baseUrl = process.env["API_BASE_URL"] ?? "http://localhost:3014";
  jalankanSkenarioClient(buatFetchTransport(baseUrl))
    .then(() => {
      console.log("\nSELURUH KONTRAK OPENAPI & ALUR CLIENT TERVERIFIKASI SUKSES.");
    })
    .catch((err) => {
      console.error("Client gagal memverifikasi kontrak API:", err instanceof Error ? err.message : err);
      process.exit(1);
    });
}
