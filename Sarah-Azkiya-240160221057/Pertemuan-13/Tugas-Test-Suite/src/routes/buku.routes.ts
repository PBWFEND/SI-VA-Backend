import { Router } from "express";
import {
  handlerBuatBuku,
  handlerDaftarBuku,
  handlerDetailBuku,
  handlerHapusBuku,
  handlerUbahBuku,
} from "../controller/buku.controller.ts";
import { autentikasiWajib, periksaRole } from "../middleware/auth.middleware.ts";

export const bukuRoutes = Router();

bukuRoutes.get("/", handlerDaftarBuku);
bukuRoutes.get("/:id", handlerDetailBuku);
bukuRoutes.post("/", autentikasiWajib, periksaRole("staf", "dosen"), handlerBuatBuku);
bukuRoutes.patch("/:id", autentikasiWajib, periksaRole("staf"), handlerUbahBuku);
bukuRoutes.delete("/:id", autentikasiWajib, periksaRole("staf"), handlerHapusBuku);
