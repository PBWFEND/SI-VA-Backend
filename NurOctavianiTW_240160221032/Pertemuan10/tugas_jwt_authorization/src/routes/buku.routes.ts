import { Router } from "express";
import { bukuController } from "../controller/buku.controller.ts";
import { autentikasiWajib, periksaRole } from "../middleware/auth.middleware.ts";

const router = Router();

router.use(autentikasiWajib);

router.get("/", periksaRole("admin", "petugas", "anggota"), bukuController.getAll);
router.get("/:id", periksaRole("admin", "petugas", "anggota"), bukuController.getById);
router.post("/", periksaRole("admin", "petugas"), bukuController.create);
router.patch("/:id", periksaRole("admin", "petugas"), bukuController.update);
router.delete("/:id", periksaRole("admin", "petugas"), bukuController.delete);

export default router;
export { router };
