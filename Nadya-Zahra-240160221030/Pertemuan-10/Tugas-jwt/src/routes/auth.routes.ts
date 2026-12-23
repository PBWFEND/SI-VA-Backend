import { Router } from "express";
import {
  handlerLogin,
  handlerMe,
  handlerPengurusEksklusif,
  handlerRegister,
  handlerStafEksklusif,
} from "../controller/auth.controller.ts";
import { autentikasiWajib, periksaRole } from "../middleware/auth.middleware.ts";

export const buatAuthRoutes = (): Router => {
  const router = Router();

  router.post("/register", handlerRegister);
  router.post("/login", handlerLogin);
  router.get("/me", autentikasiWajib, handlerMe);
  // Endpoint khusus role ketiga ('pengurus' pada organisasi & 'staf' literal sesuai Latihan Individu P10).
  router.get("/pengurus", autentikasiWajib, periksaRole("pengurus"), handlerPengurusEksklusif);
  router.get("/staf", autentikasiWajib, periksaRole("staf"), handlerStafEksklusif);

  return router;
};
