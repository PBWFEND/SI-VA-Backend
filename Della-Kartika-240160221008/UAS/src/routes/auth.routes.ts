import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { login, me, register } from "../controller/auth.controller.ts";
import { authenticateToken } from "../middleware/auth.middleware.ts";

const authRoutes = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === "test",
  message: {
    success: false,
    message:
      "Terlalu banyak percobaan autentikasi dari IP ini. Silakan coba lagi setelah 15 menit.",
    code: "BAD_REQUEST",
  },
});

authRoutes.post("/register", authLimiter, register);
authRoutes.post("/login", authLimiter, login);
authRoutes.get("/me", authenticateToken, me);

export { authRoutes };
