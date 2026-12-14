import { Router } from "express";
import { handlerBuatBuku, handlerDaftarBuku } from "../controller/buku.controller.ts";
import { pembatasiTulisBuku } from "../middleware/security.middleware.ts";
import { validasiQueryBuku } from "../middleware/validation.middleware.ts";

const bukuRoutes = Router();

bukuRoutes.get("/", validasiQueryBuku, handlerDaftarBuku);
bukuRoutes.post("/", pembatasiTulisBuku, handlerBuatBuku);

export { bukuRoutes };
