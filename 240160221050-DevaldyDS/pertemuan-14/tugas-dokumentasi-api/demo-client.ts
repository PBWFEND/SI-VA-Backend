import {
  selesaikanRespons,
  temukanErrorSkema,
  type DokumenOpenAPI,
} from "./src/docs/skema.js";

const baseUrl = (process.env.BASE_URL ?? "http://localhost:3008").replace(/\/$/, "");

const pathKontrak = (path: string): string => path.split("?")[0] ?? path;

const templatePath = (path: string, dokumen: DokumenOpenAPI): string | undefined => {
  const unsur = pathKontrak(path).split("/");
  return Object.keys(dokumen.paths).find((template) => {
    const pola = template.split("/");
    return (
      pola.length === unsur.length &&
      pola.every((bagian, indeks) => bagian.startsWith("{") || bagian === unsur[indeks])
    );
  });
};

const panggilBerbasisKontrak = async (
  dokumen: DokumenOpenAPI,
  method: "GET" | "POST" | "PATCH" | "DELETE",
  path: string,
  opsi: { body?: unknown; token?: string } = {},
) => {
  const template = templatePath(path, dokumen);
  if (!template) {
    throw new Error(`Path ${path} tidak ditemukan pada dokumen OpenAPI`);
  }

  const operasi = dokumen.paths[template]?.[method.toLowerCase()];
  if (!operasi) {
    throw new Error(`Operasi ${method} ${template} tidak terdokumentasi`);
  }

  const headers: Record<string, string> = {};
  if (opsi.token) headers.Authorization = `Bearer ${opsi.token}`;
  if (opsi.body !== undefined) headers["Content-Type"] = "application/json";

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    ...(opsi.body !== undefined ? { body: JSON.stringify(opsi.body) } : {}),
  });

  const statusKey = String(response.status);
  const responsMentah = operasi.responses[statusKey];
  if (!responsMentah) {
    throw new Error(
      `Status ${response.status} pada ${method} ${path} (template ${template}) tidak terdokumentasi`,
    );
  }

  const responsKontrak = selesaikanRespons(
    responsMentah,
    dokumen.components.responses,
  );
  if (!responsKontrak) {
    throw new Error(`Referensi response ${statusKey} pada ${method} ${template} gagal diselesaikan`);
  }

  const headerRequestId = response.headers.get("x-request-id") ?? "";
  if (!/^[0-9a-f-]{36}$/i.test(headerRequestId)) {
    throw new Error(`Header X-Request-Id tidak valid pada ${method} ${path}: "${headerRequestId}"`);
  }

  if (response.status === 204) {
    return { status: response.status, body: null, requestId: headerRequestId };
  }

  const body = (await response.json()) as Record<string, unknown>;
  const skemaJson = responsKontrak.content?.["application/json"]?.schema;
  if (!skemaJson) {
    throw new Error(`Skema JSON tidak tersedia untuk ${statusKey} ${method} ${template}`);
  }

  const errors = temukanErrorSkema(skemaJson, body, dokumen.components.schemas);
  if (errors.length > 0) {
    throw new Error(
      `Response ${method} ${path} (${response.status}) melanggar kontrak:\n- ${errors.join("\n- ")}`,
    );
  }

  if (body.requestId !== headerRequestId) {
    throw new Error(`Ketidakcocokan requestId header vs body pada ${method} ${path}`);
  }

  return { status: response.status, body, requestId: headerRequestId };
};

const jalankanDemo = async () => {
  console.log(`Mengambil kontrak dari ${baseUrl}/openapi.json ...`);
  const respDokumen = await fetch(`${baseUrl}/openapi.json`);
  if (!respDokumen.ok) {
    throw new Error(
      `Gagal mengambil /openapi.json (status ${respDokumen.status}). Pastikan server sedang berjalan.`,
    );
  }

  const dokumen = (await respDokumen.json()) as DokumenOpenAPI;
  console.log(
    `Kontrak dimuat: ${dokumen.info.title} v${dokumen.info.version} (OpenAPI ${dokumen.openapi})`,
  );

  const emailDemo = `demo.${Date.now()}@example.com`;
  const passwordDemo = "PasswordDemo123!";

  const langkah1 = await panggilBerbasisKontrak(dokumen, "GET", "/health");
  console.log(`[1] GET /health -> ${langkah1.status} OK (requestId=${langkah1.requestId})`);

  const langkah2 = await panggilBerbasisKontrak(dokumen, "GET", "/buku");
  console.log(
    `[2] GET /buku (tanpa token) -> ${langkah2.status} ${String(langkah2.body?.code)} OK`,
  );

  const langkah3 = await panggilBerbasisKontrak(dokumen, "POST", "/auth/register", {
    body: { email: emailDemo, password: passwordDemo },
  });
  console.log(`[3] POST /auth/register (${emailDemo}) -> ${langkah3.status} OK`);

  const langkah4 = await panggilBerbasisKontrak(dokumen, "POST", "/auth/login", {
    body: { email: emailDemo, password: passwordDemo },
  });
  const dataLogin = langkah4.body?.data as { accessToken: string };
  const token = dataLogin.accessToken;
  console.log(`[4] POST /auth/login -> ${langkah4.status} OK (token diterima)`);

  const langkah5 = await panggilBerbasisKontrak(dokumen, "GET", "/buku", { token });
  const daftarBuku = langkah5.body?.data as unknown[];
  console.log(`[5] GET /buku (dengan JWT) -> ${langkah5.status} OK (${daftarBuku.length} buku)`);

  const langkah6 = await panggilBerbasisKontrak(dokumen, "GET", "/buku?minStok=abc", {
    token,
  });
  console.log(
    `[6] GET /buku?minStok=abc -> ${langkah6.status} ${String(langkah6.body?.code)} OK`,
  );

  const langkah7 = await panggilBerbasisKontrak(dokumen, "GET", "/buku/999999", {
    token,
  });
  console.log(
    `[7] GET /buku/999999 -> ${langkah7.status} ${String(langkah7.body?.code)} OK`,
  );

  const langkah8 = await panggilBerbasisKontrak(dokumen, "POST", "/buku", {
    token,
    body: { judul: "Clean Code", penulis: "Robert Martin", tahun: 2008, stok: 5 },
  });
  console.log(
    `[8] POST /buku (role mahasiswa) -> ${langkah8.status} ${String(langkah8.body?.code)} OK`,
  );

  console.log("\nPemeriksaan skema lokal:");
  const contohValid = {
    id: 1,
    judul: "Clean Code",
    penulis: "Robert Martin",
    tahun: 2008,
    stok: 5,
  };
  const errValid = temukanErrorSkema(
    { $ref: "#/components/schemas/Buku" },
    contohValid,
    dokumen.components.schemas,
  );
  console.log(`- Buku valid: ${errValid.length === 0 ? "LULUS" : "GAGAL"}`);

  const contohRusak = { id: "1", penulis: "AB", tahun: 900, stok: -2 };
  const errRusak = temukanErrorSkema(
    { $ref: "#/components/schemas/Buku" },
    contohRusak,
    dokumen.components.schemas,
  );
  console.log(
    `- Buku tidak valid ditolak (${errRusak.length} kesalahan): ${errRusak.join("; ")}`,
  );
};

jalankanDemo().catch((error) => {
  console.error("Demo client gagal:", error instanceof Error ? error.message : error);
  process.exit(1);
});
