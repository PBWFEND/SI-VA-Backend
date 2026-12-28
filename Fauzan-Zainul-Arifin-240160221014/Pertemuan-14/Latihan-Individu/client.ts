import { cocokSkema } from "./src/docs/skema.ts";
import type { DokumenOpenAPI } from "./src/docs/openapi.ts";

const baseUrl = process.env.API_BASE_URL ?? "http://localhost:3014";

const pathKontrak = (path: string): string => path.split("?")[0] ?? path;

const templatePath = (dokumen: DokumenOpenAPI, path: string): string | undefined => {
  const unsur = pathKontrak(path).split("/");
  return Object.keys(dokumen.paths).find((template) => {
    const pola = template.split("/");
    return pola.length === unsur.length && pola.every((bagian, i) => bagian.startsWith("{") || bagian === unsur[i]);
  });
};

const jalankan = async (): Promise<void> => {
  const resDoc = await fetch(`${baseUrl}/openapi.json`);
  if (!resDoc.ok) throw new Error(`Gagal membaca /openapi.json: ${resDoc.status}`);
  const dokumen = (await resDoc.json()) as DokumenOpenAPI;
  const skema = dokumen.components.schemas;

  const panggil = async (path: string, method: string, init: RequestInit = {}) => {
    const res = await fetch(`${baseUrl}${path}`, init);
    const teks = await res.text();
    const body = teks === "" ? undefined : JSON.parse(teks);
    const tpl = templatePath(dokumen, path);
    const statuses = tpl ? Object.keys(dokumen.paths[tpl]?.[method]?.responses ?? {}).map(Number) : [];
    if (!statuses.includes(res.status)) {
      throw new Error(`Status ${res.status} untuk ${method.toUpperCase()} ${tpl ?? path} tidak terdokumentasi`);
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
  pastikanSkema("ResponsSehat", sehat.body);
  console.log(`2. Kesehatan: status ${sehat.status}`);

  const buat = await panggil("/api/buku", "post", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      judul: "Clean Code",
      penulis: "Robert Martin",
      stok: 5,
      penerbit: "Prentice Hall",
    }),
  });
  pastikanSkema("ResponsBuku", buat.body);
  console.log(`3. Buat buku: status ${buat.status}`);

  const daftar = await panggil("/api/buku?judul=clean&minStok=3", "get");
  pastikanSkema("ResponsDaftarBuku", daftar.body);
  console.log(`4. Daftar buku: status ${daftar.status}`);

  const detail = await panggil("/api/buku/1", "get");
  pastikanSkema("ResponsBuku", detail.body);
  console.log(`5. Detail buku: status ${detail.status}`);

  const gagal = await panggil("/api/buku", "post", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ judul: "", penulis: "Robert Martin" }),
  });
  pastikanSkema("ResponsError", gagal.body);
  console.log(`6. Validasi gagal: status ${gagal.status}, skema error sesuai`);

  const benar = cocokSkema(
    { $ref: "#/components/schemas/BukuBaru" },
    { judul: "Clean Code", penulis: "Robert Martin", stok: 5, penerbit: "Prentice Hall" },
    skema,
  );
  const salah = cocokSkema(
    { $ref: "#/components/schemas/BukuBaru" },
    { judul: "", penulis: "Robert Martin" },
    skema,
  );
  console.log(`7. Contoh skema benar: ${benar}`);
  console.log(`8. Contoh skema salah: ${salah}`);
};

try {
  await jalankan();
} catch (err) {
  console.error("client gagal:", err instanceof Error ? err.message : String(err));
  process.exitCode = 1;
}
