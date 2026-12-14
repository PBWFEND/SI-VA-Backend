import { fileURLToPath } from "node:url";
import { cocokSkema } from "./src/docs/skema.ts";
import type { DokumenOpenAPI, OperasiDokumen } from "./src/docs/openapi.ts";

export type HasilPanggilanKontrak<T = unknown> = {
  status: number;
  terdokumentasi: boolean;
  sesuaiSkema: boolean;
  requestId: string | null;
  data: T;
};

export type HasilClientIntegrasi = {
  judulApi: string;
  versiApi: string;
  jumlahPath: number;
  healthStatus: number;
  totalBuku: number;
  emailUji: string;
  errorStatus: number;
  errorKode: string;
};

const normalisasiBaseUrl = (baseUrl: string): string => baseUrl.replace(/\/+$/, "");

export const operasiKontrak = (
  dokumen: DokumenOpenAPI,
  pathTemplate: string,
  method: "get" | "post" | "put" | "patch" | "delete",
): OperasiDokumen => {
  const jalur = dokumen.paths[pathTemplate];
  if (!jalur) {
    throw new Error(`Path '${pathTemplate}' tidak ditemukan di dokumen OpenAPI`);
  }
  const operasi = jalur[method];
  if (!operasi) {
    throw new Error(`Method '${method.toUpperCase()}' pada '${pathTemplate}' tidak ditemukan di dokumen OpenAPI`);
  }
  return operasi;
};

export const templatePath = (pathTemplate: string, params: Record<string, string | number>): string =>
  pathTemplate.replace(/\{([^}]+)\}/g, (_utuh, nama: string) => {
    const nilai = params[nama];
    if (nilai === undefined) {
      throw new Error(`Parameter path '${nama}' wajib diisi untuk '${pathTemplate}'`);
    }
    return encodeURIComponent(String(nilai));
  });

export const statusTerdokumentasi = (operasi: OperasiDokumen, status: number): boolean =>
  Object.hasOwn(operasi.responses, String(status));

export const bacaKontrakDariServer = async (baseUrl: string): Promise<DokumenOpenAPI> => {
  const url = `${normalisasiBaseUrl(baseUrl)}/openapi.json`;
  const respons = await fetch(url);
  if (!respons.ok) {
    throw new Error(`Gagal mengambil kontrak OpenAPI dari ${url}: HTTP ${respons.status}`);
  }
  const dokumen = (await respons.json()) as DokumenOpenAPI;
  if (
    typeof dokumen.openapi !== "string" ||
    !dokumen.info ||
    !dokumen.paths ||
    !dokumen.components?.schemas
  ) {
    throw new Error("Dokumen OpenAPI dari server tidak memiliki struktur utama yang valid");
  }
  return dokumen;
};

export const panggilSesuaiKontrak = async <T = unknown>(
  baseUrl: string,
  dokumen: DokumenOpenAPI,
  opsi: {
    pathTemplate: string;
    method: "get" | "post" | "put" | "patch" | "delete";
    pathParams?: Record<string, string | number>;
    query?: Record<string, string | number>;
    body?: unknown;
    token?: string;
  },
): Promise<HasilPanggilanKontrak<T>> => {
  const operasi = operasiKontrak(dokumen, opsi.pathTemplate, opsi.method);
  const pathAktual = opsi.pathParams ? templatePath(opsi.pathTemplate, opsi.pathParams) : opsi.pathTemplate;
  const search = new URLSearchParams();
  if (opsi.query) {
    for (const [kunci, nilai] of Object.entries(opsi.query)) {
      search.set(kunci, String(nilai));
    }
  }
  const qs = search.toString();
  const targetUrl = `${normalisasiBaseUrl(baseUrl)}${pathAktual}${qs ? `?${qs}` : ""}`;

  const headers: Record<string, string> = {};
  if (opsi.token) headers.Authorization = `Bearer ${opsi.token}`;
  if (opsi.body !== undefined) headers["Content-Type"] = "application/json";

  const respons = await fetch(targetUrl, {
    method: opsi.method.toUpperCase(),
    headers,
    ...(opsi.body !== undefined ? { body: JSON.stringify(opsi.body) } : {}),
  });

  const terdokumentasi = statusTerdokumentasi(operasi, respons.status);
  if (!terdokumentasi) {
    throw new Error(
      `Status HTTP ${respons.status} pada ${opsi.method.toUpperCase()} ${opsi.pathTemplate} tidak terdokumentasi di OpenAPI`,
    );
  }

  const spesifikasiRespons = operasi.responses[String(respons.status)];
  const mediaJson = spesifikasiRespons?.content?.["application/json"];
  const rawText = await respons.text();
  const data = (rawText ? JSON.parse(rawText) : null) as T;

  let sesuaiSkema = true;
  if (mediaJson) {
    sesuaiSkema = cocokSkema(mediaJson.schema, data, dokumen.components.schemas);
    if (!sesuaiSkema) {
      throw new Error(
        `Response ${opsi.method.toUpperCase()} ${opsi.pathTemplate} status ${respons.status} tidak cocok dengan skema OpenAPI`,
      );
    }
  }

  return {
    status: respons.status,
    terdokumentasi,
    sesuaiSkema,
    requestId: respons.headers.get("x-request-id"),
    data,
  };
};

export const jalankanClientIntegrasi = async (baseUrl: string): Promise<HasilClientIntegrasi> => {
  const dokumen = await bacaKontrakDariServer(baseUrl);
  const jumlahPath = Object.keys(dokumen.paths).length;

  const health = await panggilSesuaiKontrak<{ success: boolean; data: { status: string } }>(baseUrl, dokumen, {
    pathTemplate: "/health",
    method: "get",
  });

  const daftarBuku = await panggilSesuaiKontrak<{ success: boolean; total: number; data: unknown[] }>(
    baseUrl,
    dokumen,
    {
      pathTemplate: "/buku",
      method: "get",
    },
  );

  const emailUji = `client.kontrak.${Date.now()}@kampus.ac.id`;
  const passwordUji = "RahasiaClient123!";

  await panggilSesuaiKontrak(baseUrl, dokumen, {
    pathTemplate: "/auth/register",
    method: "post",
    body: {
      nama: "Client Kontrak OpenAPI",
      email: emailUji,
      password: passwordUji,
    },
  });

  const login = await panggilSesuaiKontrak<{ success: boolean; data: { token: string } }>(baseUrl, dokumen, {
    pathTemplate: "/auth/login",
    method: "post",
    body: {
      email: emailUji,
      password: passwordUji,
    },
  });

  await panggilSesuaiKontrak(baseUrl, dokumen, {
    pathTemplate: "/protected/me",
    method: "get",
    token: login.data.data.token,
  });

  const errorBuku = await panggilSesuaiKontrak<{
    success: false;
    code: string;
    message: string;
    requestId: string;
  }>(baseUrl, dokumen, {
    pathTemplate: "/buku/{id}",
    method: "get",
    pathParams: { id: "bukan-angka" },
  });

  return {
    judulApi: dokumen.info.title,
    versiApi: dokumen.info.version,
    jumlahPath,
    healthStatus: health.status,
    totalBuku: daftarBuku.data.total,
    emailUji,
    errorStatus: errorBuku.status,
    errorKode: errorBuku.data.code,
  };
};

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const baseUrl = process.env.API_BASE_URL ?? "http://localhost:3014";
  try {
    const hasil = await jalankanClientIntegrasi(baseUrl);
    console.log("Ringkasan Client Berbasis Kontrak OpenAPI 3.1");
    console.log(`- API         : ${hasil.judulApi} (v${hasil.versiApi})`);
    console.log(`- Jumlah Path : ${hasil.jumlahPath}`);
    console.log(`- GET /health : HTTP ${hasil.healthStatus} (sesuai skema)`);
    console.log(`- GET /buku   : total ${hasil.totalBuku} buku (sesuai skema)`);
    console.log(`- Auth Flow   : register & login ${hasil.emailUji} + /protected/me berhasil`);
    console.log(`- Error Check : HTTP ${hasil.errorStatus} (${hasil.errorKode}) sesuai skema ResponsError`);
  } catch (error) {
    console.error("Client berbasis kontrak gagal dijalankan:", error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
