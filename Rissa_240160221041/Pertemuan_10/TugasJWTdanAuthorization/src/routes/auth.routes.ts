import { Router } from "express";
import { handleRegister, handleLogin } from "../controller/auth.controller.ts";

export const authRoutes = Router();

authRoutes.post("/register", handleRegister);
authRoutes.post("/login", handleLogin);