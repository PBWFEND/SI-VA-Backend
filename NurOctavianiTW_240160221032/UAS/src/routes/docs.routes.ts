import { Router } from "express";
import { dokumenOpenAPI } from "../docs/openapi.ts";
import { halamanDokumentasi } from "../docs/halaman.ts";

const router = Router();

router.get("/openapi.json", (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  return res.status(200).json(dokumenOpenAPI);
});

router.get("/docs", (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  return res.status(200).send(halamanDokumentasi(dokumenOpenAPI));
});

export { router as docsRoutes };
export default router;
