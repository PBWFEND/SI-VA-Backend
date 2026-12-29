/**
 * Pertemuan 13 — Route resource buku.
 * Tujuan: memetakan endpoint ke controller tanpa logika tambahan, supaya
 *         perubahan perilaku dapat diuji lewat satu lapisan yang jelas.
 * Cara menjalankan: dipasang oleh app.ts pada prefix /api/buku.
 * Contoh pengujian: GET /api/buku dan POST /api/buku.
 */

import { Router } from "express";
import {
  handlerBuatBuku,
  handlerDaftarBuku,
  handlerDetailBuku, 
  handlerHapusBuku,
} from "../controller/buku.controller.ts";

const bukuRoutes = Router();

bukuRoutes.get("/", handlerDaftarBuku);
bukuRoutes.get("/:id", handlerDetailBuku);
bukuRoutes.post("/", handlerBuatBuku);
bukuRoutes.delete("/:id", handlerHapusBuku);

export { bukuRoutes };