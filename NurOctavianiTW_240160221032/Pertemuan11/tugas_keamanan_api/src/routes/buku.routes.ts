import { Router } from "express";
import { bukuController } from "../controller/buku.controller.ts";
import { autentikasiWajib, periksaRole } from "../middleware/auth.middleware.ts";
import { pembatasiKetat } from "../middleware/security.middleware.ts";
import { validasiFilterBuku } from "../middleware/validation.middleware.ts";

const router = Router();

router.use(autentikasiWajib);

router.get("/", periksaRole("admin", "petugas", "anggota"), validasiFilterBuku, bukuController.getAll);
router.get("/:id", periksaRole("admin", "petugas", "anggota"), bukuController.getById);
router.post("/", pembatasiKetat, periksaRole("admin", "petugas"), bukuController.create);
router.patch("/:id", pembatasiKetat, periksaRole("admin", "petugas"), bukuController.update);
router.delete("/:id", pembatasiKetat, periksaRole("admin", "petugas"), bukuController.delete);

export default router;
export { router };
