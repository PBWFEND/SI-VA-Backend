import { Router } from "express";
import {
  handlerBuatAnggota,
  handlerDaftarAnggota,
  handlerDetailAnggota,
  handlerHapusAnggota,
} from "../controller/anggota.controller.ts";
import { autentikasiWajib, periksaRole } from "../middleware/auth.middleware.ts";

export const anggotaRoutes = Router();

anggotaRoutes.get("/", autentikasiWajib, periksaRole("staf", "dosen"), handlerDaftarAnggota);
anggotaRoutes.get("/:id", autentikasiWajib, periksaRole("staf", "dosen"), handlerDetailAnggota);
anggotaRoutes.post("/", autentikasiWajib, periksaRole("staf"), handlerBuatAnggota);
anggotaRoutes.delete("/:id", autentikasiWajib, periksaRole("staf"), handlerHapusAnggota);
