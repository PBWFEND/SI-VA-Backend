/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

import { Router } from "express";
import * as ctrl from "../controller/alat.controller.ts";

const router = Router();
router.get("/", ctrl.daftar);
router.get("/:id", ctrl.detail);
router.post("/", ctrl.tambah);
router.patch("/:id", ctrl.perbarui);
router.delete("/:id", ctrl.hapus);

export default router;
