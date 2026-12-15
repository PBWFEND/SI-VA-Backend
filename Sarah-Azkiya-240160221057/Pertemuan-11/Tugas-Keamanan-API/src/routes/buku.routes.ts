import { Router } from "express";
import { bukuController } from "../controller/buku.controller.ts";
import { validasiParamId, validasiQueryBuku } from "../middleware/validation.middleware.ts";
import { autentikasiWajib, periksaRole } from "../middleware/auth.middleware.ts";

export const bukuRoutes = Router();

bukuRoutes.get("/", validasiQueryBuku, bukuController.list);
bukuRoutes.get("/:id", validasiParamId, bukuController.detail);
bukuRoutes.post("/", autentikasiWajib, periksaRole("staf", "dosen"), bukuController.create);
bukuRoutes.patch("/:id", autentikasiWajib, periksaRole("staf"), validasiParamId, bukuController.update);
bukuRoutes.delete("/:id", autentikasiWajib, periksaRole("staf"), validasiParamId, bukuController.remove);
