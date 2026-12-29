import { Router } from "express";
import {
  getSemuaAbsensi,
  getAbsensiById,
  postAbsensi,
  patchAbsensi,
  deleteAbsensi,
} from "../controller/absensiController.ts";
import {
  authenticateToken,
  authorizeRoles,
} from "../middleware/auth.middleware.ts";

const router = Router();

// Seluruh endpoint data absensi wajib membawa JWT valid
router.use(authenticateToken);

// Baca & tambah: semua pengguna terautentikasi (MAHASISWA dibatasi kepemilikan NIM di controller)
router.get("/", getSemuaAbsensi);
router.get("/:id", getAbsensiById);
router.post("/", postAbsensi);

// Ubah: hanya ADMIN, DOSEN, atau STAF
router.patch("/:id", authorizeRoles("ADMIN", "DOSEN", "STAF"), patchAbsensi);

// Hapus: hanya ADMIN
router.delete("/:id", authorizeRoles("ADMIN"), deleteAbsensi);

export default router;
