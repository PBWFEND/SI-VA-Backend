import { Router } from "express";
import {
  handlerBuatBuku,
  handlerDaftarBuku,
} from "../controller/buku.controller.ts";
import {
  validasiBodyBuku,
  validasiQueryBuku,
} from "../middleware/validation.middleware.ts";
import { strictPostBukuLimiter } from "../middleware/security.middleware.ts";

const bukuRoutes = Router();

// GET: validasi query sebelum mengambil data.
bukuRoutes.get("/", validasiQueryBuku, handlerDaftarBuku);

// POST: batasi request, validasi body, lalu simpan buku.
bukuRoutes.post(
  "/",
  strictPostBukuLimiter,
  validasiBodyBuku,
  handlerBuatBuku,
);

export { bukuRoutes };
