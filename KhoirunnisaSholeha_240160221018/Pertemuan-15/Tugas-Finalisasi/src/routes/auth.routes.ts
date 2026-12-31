import { Router } from "express";
import { handlerLogin, handlerMe, handlerRegister } from "../controller/auth.controller.ts";
import { autentikasiWajib } from "../middleware/auth.middleware.ts";
import { buatPembatasiAuth } from "../middleware/security.middleware.ts";

export const buatAuthRoutes = (): Router => {
  const router = Router();
  const authLimiter = buatPembatasiAuth();

  router.post("/register", authLimiter, handlerRegister);
  router.post("/login", authLimiter, handlerLogin);
  router.get("/me", autentikasiWajib, handlerMe);

  return router;
};
