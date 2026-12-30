/**
 * Client demo integrasi P14: membaca /openapi.json, mengirim 2 request (POST & GET),
 * lalu memeriksa status dan struktur response sebelum menggunakan data.
 */

export const jalankanClientDemo = async (baseUrl: string) => {
  const specRes = await fetch(`${baseUrl}/openapi.json`);
  if (specRes.status !== 200) throw new Error("Gagal membaca /openapi.json");
  const spec = (await specRes.json()) as { openapi: string; paths: Record<string, unknown> };

  const postRes = await fetch(`${baseUrl}/api/buku`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ judul: "Kontrak OpenAPI", penulis: "Faishal", stok: 4, penerbit: "UNSAP Press" }),
  });
  const postBody = (await postRes.json()) as { success?: boolean; data?: { id?: number; judul?: string; penerbit?: string } };
  if (postRes.status !== 201 || postBody.success !== true || typeof postBody.data?.id !== "number") {
    throw new Error("Skema response POST /api/buku tidak sesuai kontrak");
  }

  const getRes = await fetch(`${baseUrl}/api/buku/${postBody.data.id}`);
  const getBody = (await getRes.json()) as { success?: boolean; data?: { id?: number; judul?: string } };
  if (getRes.status !== 200 || getBody.success !== true || getBody.data?.judul !== "Kontrak OpenAPI") {
    throw new Error("Skema response GET /api/buku/:id tidak sesuai kontrak");
  }

  return { openapiVersion: spec.openapi, pathCount: Object.keys(spec.paths).length, createdId: postBody.data.id, judul: getBody.data.judul };
};

if (import.meta.url === `file://${process.argv[1]?.replace(/\\/g, "/")}`) {
  const url = process.env.API_URL ?? "http://localhost:3014";
  jalankanClientDemo(url).then((out) => console.log(JSON.stringify(out, null, 2)));
}
