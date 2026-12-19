/**
 * Pertemuan 15 — Route resource buku.
 * Tujuan: memetakan endpoint ke controller tanpa logika tambahan, sehingga
 *         pemeriksaan deployment menguji jalur yang sama dengan pengembangan.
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

/** Daftar buku memakai controller agar filter query divalidasi sebelum service dipanggil. */
bukuRoutes.get("/", handlerDaftarBuku);

/** Detail buku memakai route parameter yang diperiksa oleh controller. */
bukuRoutes.get("/:id", handlerDetailBuku);

/** Pembuatan buku memakai controller untuk validasi body dan pembentukan response. */
bukuRoutes.post("/", handlerBuatBuku);

export { bukuRoutes };
