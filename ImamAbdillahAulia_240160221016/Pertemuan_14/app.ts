/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

import express from "express";
import { renderHalamanDocs } from "./src/docs/halaman.ts";
import { dokumenOpenAPI } from "./src/docs/openapi.ts";

const app = express();
app.use(express.json());

app.get("/health", (_req, res) => res.json({ success: true, layanan: "SaranaKampus OpenAPI", pertemuan: 14 }));
app.get("/openapi.json", (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.json(dokumenOpenAPI);
});
app.get("/docs", (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.type("html").send(renderHalamanDocs("Dokumentasi SaranaKampus API"));
});

export default app;
