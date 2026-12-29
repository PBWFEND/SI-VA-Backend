import { Router } from "express";
import {
  getAllPengguna,
  getMe,
  getRekapAbsensiStaf,
} from "../controller/protected.controller.ts";
import {
  autentikasiWajib,
  periksaRole,
} from "../middleware/auth.middleware.ts";

const router = Router();

// Seluruh endpoint di router /protected wajib memiliki JWT valid.
router.use(autentikasiWajib);

// GET /protected/me — Profil pengguna yang sedang login (mahasiswa, dosen, staf)
router.get("/me", getMe);

// GET /protected/pengguna — Daftar seluruh akun pengguna (khusus role dosen)
router.get("/pengguna", periksaRole("dosen"), getAllPengguna);

// GET /protected/staf/rekap-absensi — Rekap absensi mahasiswa (khusus role staf)
router.get("/staf/rekap-absensi", periksaRole("staf"), getRekapAbsensiStaf);

export default router;
export { router };
