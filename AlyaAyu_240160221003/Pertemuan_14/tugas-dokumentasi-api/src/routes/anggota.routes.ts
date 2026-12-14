import { Router } from "express";
import * as anggotaController from "../controller/anggota.controller.ts";
import { autentikasiWajib, periksaRole } from "../middleware/auth.middleware.ts";

const router = Router();

router.use(autentikasiWajib);

router.get("/", anggotaController.getAllAnggota);
router.get("/:id", anggotaController.getAnggotaById);
router.post("/", periksaRole("dosen", "staf"), anggotaController.createAnggota);
router.patch("/:id", periksaRole("dosen", "staf"), anggotaController.updateAnggota);
router.delete("/:id", periksaRole("dosen", "staf"), anggotaController.deleteAnggota);

export { router as anggotaRoutes };
