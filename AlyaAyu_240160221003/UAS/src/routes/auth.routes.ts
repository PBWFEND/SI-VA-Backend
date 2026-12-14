import { Router } from "express";
import { handlerLogin, handlerRegister } from "../controller/auth.controller.ts";
import { pembatasiAuth } from "../middleware/security.middleware.ts";

const authRoutes = Router();

authRoutes.use(pembatasiAuth);
authRoutes.post("/register", handlerRegister);
authRoutes.post("/login", handlerLogin);

export { authRoutes };
