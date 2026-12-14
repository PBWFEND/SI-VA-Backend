import { Router } from "express";
import { handlerLogin, handlerRegister } from "../controller/auth.controller.ts";

const authRoutes = Router();

// Register membuat akun baru setelah controller memvalidasi input.
authRoutes.post("/register", handlerRegister);

// Login memverifikasi kredensial tanpa mengirim password atau passwordHash ke client.
authRoutes.post("/login", handlerLogin);

export default authRoutes;
export { authRoutes };

