import { Router } from "express";
import * as anggotaController from "../controller/anggota.controller.ts";
import { autentikasiWajib, periksaRole } from "../middleware/auth.middleware.ts";

const router = Router();

router.use(autentikasiWajib);

router.get("/", periksaRole("admin", "petugas"), anggotaController.getAllAnggota);
router.get("/:id", periksaRole("admin", "petugas"), anggotaController.getAnggotaById);
router.post("/", periksaRole("admin", "petugas"), anggotaController.createAnggota);
router.patch("/:id", periksaRole("admin", "petugas"), anggotaController.updateAnggota);
router.delete("/:id", periksaRole("admin"), anggotaController.deleteAnggota);

export { router as anggotaRoutes };
