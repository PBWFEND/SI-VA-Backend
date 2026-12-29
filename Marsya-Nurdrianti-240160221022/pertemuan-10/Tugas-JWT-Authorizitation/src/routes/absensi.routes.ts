import { Router } from "express";
import { absensiController } from "../controller/absensi.controller.ts";
import {
  autentikasiWajib,
  periksaRole,
} from "../middleware/auth.middleware.ts";

const router = Router();

// Seluruh operasi resource absensi memerlukan JWT valid.
router.use(autentikasiWajib);

// GET /api/absensi — Mengambil seluruh data absensi (mahasiswa, dosen, staf)
router.get(
  "/",
  periksaRole("mahasiswa", "dosen", "staf"),
  absensiController.getAll
);

// GET /api/absensi/:id — Mengambil detail data satu absensi (mahasiswa, dosen, staf)
router.get(
  "/:id",
  periksaRole("mahasiswa", "dosen", "staf"),
  absensiController.getById
);

// POST /api/absensi — Menambahkan data absensi baru (mahasiswa, dosen, staf)
router.post(
  "/",
  periksaRole("mahasiswa", "dosen", "staf"),
  absensiController.create
);

// PATCH /api/absensi/:id — Memperbarui data absensi secara parsial (khusus dosen dan staf)
router.patch(
  "/:id",
  periksaRole("dosen", "staf"),
  absensiController.update
);

// DELETE /api/absensi/:id — Menghapus data absensi (khusus staf)
router.delete(
  "/:id",
  periksaRole("staf"),
  absensiController.delete
);

export default router;
export { router };
