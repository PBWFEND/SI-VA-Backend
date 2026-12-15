import { Router } from "express";
import { authController } from "../controller/auth.controller.ts";
import { pembatasiAuth } from "../middleware/security.middleware.ts";

export const authRoutes = Router();

authRoutes.post("/register", pembatasiAuth, authController.register);
authRoutes.post("/login", pembatasiAuth, authController.login);
