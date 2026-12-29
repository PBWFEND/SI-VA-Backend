/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
 * Kelas : SI-VA
 */

import express from "express";
import { renderHalamanDocs } from "./src/docs/halaman.ts";
import { dokumenOpenAPI } from "./src/docs/openapi.ts";

const app = express();
app.use(express.json());

app.get("/health", (_req, res) => res.json({ success: true, layanan: "RuangLab OpenAPI", pertemuan: 14 }));
app.get("/openapi.json", (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.json(dokumenOpenAPI);
});
app.get("/docs", (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.type("html").send(renderHalamanDocs("Dokumentasi RuangLab Kampus API"));
});

export default app;
