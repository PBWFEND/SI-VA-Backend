import { Router } from "express";
import { absensiController } from "../controller/absensi.controller.ts";
import { autentikasiWajib, periksaRole } from "../middleware/auth.middleware.ts";

const router = Router();

// Seluruh operasi resource /absensi memerlukan autentikasi JWT
router.use(autentikasiWajib);

// Semua pengguna terautentikasi (mahasiswa, staf, pengurus, admin, dosen) dapat membaca & mencatat absensi
router.get("/", absensiController.getAll);
router.get("/:id", absensiController.getById);
router.post("/", absensiController.create);

// Perubahan data absensi hanya diizinkan untuk staf, pengurus, admin, atau dosen
router.patch("/:id", periksaRole("staf", "pengurus", "admin", "dosen"), absensiController.update);
router.put("/:id", periksaRole("staf", "pengurus", "admin", "dosen"), absensiController.update);

// Penghapusan data absensi hanya diizinkan untuk admin atau dosen
router.delete("/:id", periksaRole("admin", "dosen"), absensiController.delete);

export default router;
export { router };

