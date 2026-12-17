import { Router } from "express";
import * as anggotaController from "../controller/anggota.controller.ts";
import { autentikasiWajib, periksaRole } from "../middleware/auth.middleware.ts";
import { pembatasiKetat } from "../middleware/security.middleware.ts";

const router = Router();

router.use(autentikasiWajib);

router.get("/", periksaRole("admin", "petugas"), anggotaController.getAllAnggota);
router.get("/:id", periksaRole("admin", "petugas"), anggotaController.getAnggotaById);
router.post("/", pembatasiKetat, periksaRole("admin", "petugas"), anggotaController.createAnggota);
router.patch("/:id", pembatasiKetat, periksaRole("admin", "petugas"), anggotaController.updateAnggota);
router.delete("/:id", pembatasiKetat, periksaRole("admin"), anggotaController.deleteAnggota);

export { router as anggotaRoutes };
