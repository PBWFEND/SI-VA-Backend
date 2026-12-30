/**
 * Pertemuan 9 — Routes authentication.
 * Tujuan: mendaftarkan endpoint register dan login pada prefix /auth.
 */

import { Router } from "express";
import { authController } from "../controller/auth.controller.ts";

const router = Router();

// POST /auth/register — Mendaftarkan akun pengguna baru
router.post("/register", authController.register);

// POST /auth/login — Memverifikasi kredensial pengguna tanpa JWT (cakupan P9)
router.post("/login", authController.login);

export default router;
export { router, router as authRoutes };
