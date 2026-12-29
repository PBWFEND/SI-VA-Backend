/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
 * Kelas : SI-VA
 */

import { Router } from "express";
import * as ctrl from "../controller/ruang.controller.ts";

const router = Router();
router.get("/", ctrl.daftar);
router.get("/:id", ctrl.detail);
router.post("/", ctrl.tambah);
router.patch("/:id", ctrl.perbarui);
router.delete("/:id", ctrl.hapus);

export default router;
