import { Router } from "express";
import { dokumenOpenAPI } from "./openapi.js";
import { halamanDokumentasi } from "./halaman.js";

const docsRoutes = Router();

docsRoutes.get("/openapi.json", (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json(dokumenOpenAPI);
});

docsRoutes.get("/docs", (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.status(200).send(halamanDokumentasi(dokumenOpenAPI));
});

export default docsRoutes;
