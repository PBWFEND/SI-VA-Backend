/**
 * Pertemuan 14 — Route resource buku.
 * Tujuan: memetakan endpoint ke controller tanpa logika tambahan, supaya daftar
 * endpoint pada dokumen OpenAPI dapat diperiksa terhadap satu sumber yang jelas.
 * Cara menjalankan: dipasang oleh app.ts pada prefix /api/buku.
 * Contoh pengujian: GET /api/buku dan POST /api/buku.
 */

import { Router } from "express";
import {
  handlerBuatBuku,
  handlerDaftarBuku,
  handlerDetailBuku,
} from "../controller/buku.controller.ts"; 

const bukuRoutes = Router();

bukuRoutes.get("/", handlerDaftarBuku);
bukuRoutes.get("/:id", handlerDetailBuku);
bukuRoutes.post("/", handlerBuatBuku);

export { bukuRoutes };  