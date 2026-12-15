import { Router } from "express";
import { handlerLogin, handlerMe, handlerRegister } from "../controller/auth.controller.ts";
import { autentikasiWajib } from "../middleware/auth.middleware.ts";
import { buatAuthRateLimiter } from "../middleware/security.middleware.ts";

export const authRoutes = Router();
const authLimiter = buatAuthRateLimiter();

authRoutes.post("/register", authLimiter, handlerRegister);
authRoutes.post("/login", authLimiter, handlerLogin);
authRoutes.get("/me", autentikasiWajib, handlerMe);
