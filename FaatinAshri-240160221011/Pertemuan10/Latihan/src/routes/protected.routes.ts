import { Router } from "express";
import { autentikasiWajib } from "../middleware/auth.middleware";
import { periksaRole } from "../middleware/role.middleware";
import {
  profilSaya,
  daftarPengguna,
  khususStaf,
} from "../controllers/protected.controller";

const router = Router();

router.get("/me", autentikasiWajib, profilSaya);
router.get("/pengguna", autentikasiWajib, periksaRole("dosen"), daftarPengguna);
router.get("/staf", autentikasiWajib, periksaRole("staf"), khususStaf);

export default router;