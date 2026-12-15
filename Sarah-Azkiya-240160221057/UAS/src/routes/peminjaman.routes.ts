import { Router } from "express";
import {
  handlerDaftarPeminjaman,
  handlerKembalikanBuku,
  handlerPinjamBuku,
} from "../controller/peminjaman.controller.ts";
import { autentikasiWajib, periksaRole } from "../middleware/auth.middleware.ts";

export const peminjamanRoutes = Router();

peminjamanRoutes.get("/", autentikasiWajib, handlerDaftarPeminjaman);
peminjamanRoutes.post("/", autentikasiWajib, periksaRole("staf"), handlerPinjamBuku);
peminjamanRoutes.patch("/:id/kembali", autentikasiWajib, periksaRole("staf"), handlerKembalikanBuku);
