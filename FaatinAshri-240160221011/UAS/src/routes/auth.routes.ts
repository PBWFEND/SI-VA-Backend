import { Router } from "express";
import { handlerLogin, handlerMe, handlerRegister } from "../controller/auth.controller.ts";
import { wajibAuth } from "../middleware/auth.middleware.ts";

const authRoutes = Router();

authRoutes.post("/register", handlerRegister);
authRoutes.post("/login", handlerLogin);
authRoutes.get("/me", wajibAuth, handlerMe);

export { authRoutes };
