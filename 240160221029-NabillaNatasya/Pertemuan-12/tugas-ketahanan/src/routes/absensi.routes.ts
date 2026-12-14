import { Router } from "express";
import { absensiController } from "../controller/absensi.controller.ts";
import { autentikasiWajib, periksaRole } from "../middleware/auth.middleware.ts";
import { validasiQueryAbsensi } from "../middleware/validation.middleware.ts";

const router = Router();

router.use(autentikasiWajib);

router.get("/", validasiQueryAbsensi, absensiController.getAll);
router.get("/:id", absensiController.getById);
router.post("/", absensiController.create);
router.patch("/:id", periksaRole("staf", "pengurus", "admin", "dosen"), absensiController.update);
router.put("/:id", periksaRole("staf", "pengurus", "admin", "dosen"), absensiController.update);
router.delete("/:id", periksaRole("admin", "dosen"), absensiController.delete);

export default router;
export { router };
