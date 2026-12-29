import { Router } from "express";
import { handlerBuatBuku, handlerDaftarBuku } from "../controller/buku.controller.ts";
import { validasiQueryBuku } from "../middleware/validation.middleware.ts";
import { pembatasiBuatBuku } from "../middleware/security.middleware.ts";

const bukuRoutes = Router();

bukuRoutes.get("/", validasiQueryBuku, handlerDaftarBuku);
bukuRoutes.post("/", pembatasiBuatBuku, handlerBuatBuku);

export { bukuRoutes };