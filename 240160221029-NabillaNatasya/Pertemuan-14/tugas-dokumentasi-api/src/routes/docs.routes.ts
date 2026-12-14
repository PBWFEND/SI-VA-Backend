/**
 * Pertemuan 14 — Router dokumentasi OpenAPI (/openapi.json dan /docs).
 */

import { Router } from "express";
import { halamanDokumentasi } from "../docs/halaman.ts";
import { dokumenOpenAPI } from "../docs/openapi.ts";

export const docsRoutes = Router();

docsRoutes.get("/openapi.json", (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json(dokumenOpenAPI);
});

docsRoutes.get("/docs", (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; img-src 'self' data: https://cdn.jsdelivr.net;"
  );
  res.type("html").status(200).send(halamanDokumentasi(dokumenOpenAPI.info.title));
});
