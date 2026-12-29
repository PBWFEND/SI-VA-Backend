/**
 * Latihan Individu Pertemuan 14 — Route resource buku.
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
