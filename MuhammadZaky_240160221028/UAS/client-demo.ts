/**
 * Client integrasi berbasis kontrak OpenAPI 3.1.0 untuk Mahasiswa API.
 * Membaca /openapi.json dari server, memetakan path konkret ke template OpenAPI,
 * memeriksa status HTTP & skema body ($ref) sebelum menggunakan data.
 */

import { cocokSkema } from "./src/docs/skema.ts";
import type { DokumenOpenAPI } from "./src/docs/openapi.ts";

const baseUrl = process.env.API_BASE_URL ?? "http://localhost:3014";

const pathKontrak = (urlPath: string): string => urlPath.split("?")[0] ?? urlPath;

const templatePath = (dokumen: DokumenOpenAPI, urlPath: string): string | undefined => {
  const unsur = pathKontrak(urlPath).split("/");
  return Object.keys(dokumen.paths).find((template) => {
    const pola = template.split("/");
    return pola.length === unsur.length && pola.every((bagian, i) => bagian.startsWith("{") || bagian === unsur[i]);
  });
};

const jalankan = async (): Promise<void> => {
  const resDoc = await fetch(`${baseUrl}/openapi.json`);
  if (!resDoc.ok) throw new Error(`Gagal membaca /openapi.json: HTTP ${resDoc.status}`);
  const dokumen = (await resDoc.json()) as DokumenOpenAPI;
  const skema = dokumen.components.schemas;

  const panggil = async (urlPath: string, method: string, init: RequestInit = {}) => {
    const res = await fetch(`${baseUrl}${urlPath}`, init);
    const teks = await res.text();
    const body: unknown = teks === "" ? undefined : JSON.parse(teks);
    const tpl = templatePath(dokumen, urlPath);
    const daftarStatus = tpl ? Object.keys(dokumen.paths[tpl]?.[method]?.responses ?? {}).map(Number) : [];
    if (!daftarStatus.includes(res.status)) {
      throw new Error(`Status ${res.status} untuk ${method.toUpperCase()} ${tpl ?? urlPath} tidak terdokumentasi`);
    }
    return { status: res.status, body };
  };

  const pastikanSkema = (nama: string, nilai: unknown) => {
    if (!cocokSkema({ $ref: `#/components/schemas/${nama}` }, nilai, skema)) {
      throw new Error(`Response tidak sesuai skema ${nama}`);
    }
  };

  console.log(`1. Kontrak: OpenAPI ${dokumen.openapi}, ${Object.keys(dokumen.paths).length} path`);

  const sehat = await panggil("/health", "get");
  pastikanSkema("ResponsHealth", sehat.body);
  console.log(`2. Kesehatan (/health): status ${sehat.status}, skema ResponsHealth valid`);

  const siap = await panggil("/ready", "get");
  pastikanSkema("ResponsReady", siap.body);
  console.log(`2b. Kesiapan (/ready): status ${siap.status}, skema ResponsReady valid`);

  // Gunakan akun fixture khusus uji atau token dari environment (tidak hardcode credential asli)
  const reg = await panggil("/auth/register", "post", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      nim: "240160229100",
      nama: "Client Demo Admin",
      email: "client.demo@example.com",
      password: "PasswordDemo123!",
      role: "ADMIN",
    }),
  });
  if (reg.status === 201) pastikanSkema("ResponsPengguna", reg.body);
  else pastikanSkema("ResponsError", reg.body);

  const login = await panggil("/auth/login", "post", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "client.demo@example.com",
      password: "PasswordDemo123!",
    }),
  });
  pastikanSkema("ResponsLogin", login.body);
  const token = (login.body as { token: string }).token;
  console.log(`3. Login JWT (/auth/login): status ${login.status}, skema ResponsLogin valid`);

  const buat = await panggil("/api/mahasiswa", "post", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      nim: "240160229101",
      nama: "Mahasiswa Demo Client",
      prodi: "Sistem Informasi",
      angkatan: 2024,
    }),
  });
  if (buat.status === 201) pastikanSkema("ResponsMahasiswa", buat.body);
  else pastikanSkema("ResponsError", buat.body);
  const createdId = buat.status === 201 ? (buat.body as { data: { id: number } }).data.id : 1;
  console.log(`4. Tambah mahasiswa (POST /api/mahasiswa): status ${buat.status}`);

  const daftar = await panggil("/api/mahasiswa?search=Demo", "get", {
    headers: { Authorization: `Bearer ${token}` },
  });
  pastikanSkema("ResponsDaftarMahasiswa", daftar.body);
  console.log(`5. Daftar mahasiswa (GET /api/mahasiswa): status ${daftar.status}, skema valid`);

  const detail = await panggil(`/api/mahasiswa/${createdId}`, "get", {
    headers: { Authorization: `Bearer ${token}` },
  });
  pastikanSkema("ResponsMahasiswa", detail.body);
  console.log(`6. Detail mahasiswa (GET /api/mahasiswa/${createdId}): status ${detail.status}, skema valid`);

  const notFound = await panggil("/api/mahasiswa/999999", "get", {
    headers: { Authorization: `Bearer ${token}` },
  });
  pastikanSkema("ResponsError", notFound.body);
  console.log(`7. Data tidak ada (GET /api/mahasiswa/999999): status ${notFound.status}, skema error valid`);

  const hapus = await panggil(`/api/mahasiswa/${createdId}`, "delete", {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  pastikanSkema("ResponsMahasiswa", hapus.body);
  console.log(`8. Cleanup hapus (DELETE /api/mahasiswa/${createdId}): status ${hapus.status}`);
};

try {
  await jalankan();
} catch (err) {
  console.error("client gagal:", err instanceof Error ? err.message : String(err));
  process.exitCode = 1;
}
