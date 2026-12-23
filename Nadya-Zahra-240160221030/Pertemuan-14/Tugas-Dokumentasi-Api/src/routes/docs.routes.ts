import { Router } from "express";
import { halamanDokumentasi } from "../docs/halaman.ts";
import { dokumenOpenAPI } from "../docs/openapi.ts";

const router = Router();

router.get("/openapi.json", (_request, response) => {
  response.setHeader("Cache-Control", "no-store");
  response.status(200).json(dokumenOpenAPI);
});

router.get("/docs", (_request, response) => {
  response.setHeader("Cache-Control", "no-store");
  response.setHeader("Content-Type", "text/html; charset=utf-8");
  response.status(200).send(halamanDokumentasi(dokumenOpenAPI));
});

export { router as docsRoutes };
