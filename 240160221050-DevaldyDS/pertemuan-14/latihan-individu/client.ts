import type { DokumenOpenAPI } from "./src/docs/skema.js";

const baseUrl = (process.env.BASE_URL ?? "http://localhost:3009").replace(/\/$/, "");

const run = async (): Promise<void> => {
  const resDoc = await fetch(`${baseUrl}/openapi.json`);
  if (!resDoc.ok) throw new Error(`Gagal ambil /openapi.json: ${resDoc.status}`);
  const doc = (await resDoc.json()) as DokumenOpenAPI;
  console.log(`Kontrak: ${doc.info.title} v${doc.info.version}`);

  const health = await (await fetch(`${baseUrl}/health`)).json();
  console.log("[1] GET /health:", health);

  const list = await (await fetch(`${baseUrl}/buku`)).json();
  console.log("[2] GET /buku:", list);
};

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
