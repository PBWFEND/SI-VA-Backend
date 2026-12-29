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