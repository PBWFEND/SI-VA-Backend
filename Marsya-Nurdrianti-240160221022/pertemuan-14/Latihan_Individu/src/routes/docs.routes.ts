
import { Router } from "express";
import { halamanDokumentasi } from "../docs/halaman.ts";
import { dokumenOpenAPI } from "../docs/openapi.ts";

const docsRoutes = Router();

/**
 * Dokumen dikirim langsung dari objek, bukan dibaca dari berkas. Perubahan kode
 * dan dokumentasi tetap berada dalam satu proses yang sama.
 */
docsRoutes.get("/openapi.json", (_request, response) => {
  response.setHeader("Cache-Control", "no-store");
  response.status(200).json(dokumenOpenAPI);
});

/**
 * HTML dibentuk setiap kali diminta agar penampil selalu mengikuti dokumen
 * terbaru. Flag `no-store` mencegah browser menyimpan daftar endpoint lama.
 */
docsRoutes.get("/docs", (_request, response) => {
  response.setHeader("Cache-Control", "no-store");
  response.status(200).type("html").send(halamanDokumentasi(dokumenOpenAPI));
});

export { docsRoutes };
