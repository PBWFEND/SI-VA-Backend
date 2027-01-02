import { Router } from "express";
import { dokumenOpenAPI } from "../docs/openapi.ts";
import { halamanDokumentasi } from "../docs/halaman.ts";

const router = Router();

// Menampilkan dokumen OpenAPI dalam format JSON.
router.get("/openapi.json", (_request, response) => {
  response.status(200).json(dokumenOpenAPI);
});

// Menampilkan halaman dokumentasi API.
router.get("/docs", (_request, response) => {
  response.status(200).type("html").send(halamanDokumentasi());
});

export default router;
