import { Router } from "express";
import * as anggotaController from "../controller/anggota.controller.ts";

const router = Router();

router.get("/", anggotaController.getAllAnggota);
router.get("/:id", anggotaController.getAnggotaById);
router.post("/", anggotaController.createAnggota);
router.patch("/:id", anggotaController.updateAnggota);
router.delete("/:id", anggotaController.deleteAnggota);

export { router as anggotaRoutes };
