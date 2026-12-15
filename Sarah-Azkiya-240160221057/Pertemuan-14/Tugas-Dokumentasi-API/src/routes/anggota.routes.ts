import { Router } from "express";
import {
  handlerBuatAnggota,
  handlerDaftarAnggota,
  handlerHapusAnggota,
} from "../controller/anggota.controller.ts";
import { autentikasiWajib, periksaRole } from "../middleware/auth.middleware.ts";

export const anggotaRoutes = Router();
anggotaRoutes.get("/", autentikasiWajib, handlerDaftarAnggota);
anggotaRoutes.post("/", autentikasiWajib, periksaRole("staf"), handlerBuatAnggota);
anggotaRoutes.delete("/:id", autentikasiWajib, periksaRole("staf"), handlerHapusAnggota);
