import { Router } from "express";
import { absensiController } from "../controller/absensi.controller.ts";
import { autentikasiWajib, periksaRole } from "../middleware/auth.middleware.ts";
import { validasiQueryAbsensi } from "../middleware/validation.middleware.ts";

const router = Router();

// Seluruh endpoint absensi dilindungi autentikasi JWT
router.use(autentikasiWajib);

// Validasi query string dijalankan sebelum controller
router.get("/", validasiQueryAbsensi, absensiController.getAll);
router.get("/:id", absensiController.getById);
router.post("/", absensiController.create);

// Perubahan data hanya untuk staf, pengurus, admin, atau dosen
router.patch("/:id", periksaRole("staf", "pengurus", "admin", "dosen"), absensiController.update);
router.put("/:id", periksaRole("staf", "pengurus", "admin", "dosen"), absensiController.update);

// Penghapusan hanya untuk admin atau dosen
router.delete("/:id", periksaRole("admin", "dosen"), absensiController.delete);

export default router;
export { router };

