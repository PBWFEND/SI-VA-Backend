import { Router } from "express";
import {
  getAllMahasiswa,
  getAllUsers,
  getMe,
  login,
  patchUserRole,
  register,
} from "../controllers/auth.controller.ts";
import { autentikasiWajib, periksaRole } from "../middlewares/auth.ts";
import { createAuthRateLimiter } from "../middlewares/security.ts";

export function createAuthRouter(): Router {
  const router = Router();
  const authRateLimiter = createAuthRateLimiter();

  router.post("/register", authRateLimiter, register);
  router.post("/login", authRateLimiter, login);
  router.get("/me", autentikasiWajib, getMe);

  return router;
}

export function createUserRouter(): Router {
  const router = Router();
  router.use(autentikasiWajib);

  router.get("/", periksaRole("ADMIN"), getAllUsers);
  router.patch("/:id/role", periksaRole("ADMIN"), patchUserRole);

  return router;
}

export function createMahasiswaRouter(): Router {
  const router = Router();
  router.use(autentikasiWajib);

  router.get("/", periksaRole("ADMIN", "DOSEN"), getAllMahasiswa);

  return router;
}
