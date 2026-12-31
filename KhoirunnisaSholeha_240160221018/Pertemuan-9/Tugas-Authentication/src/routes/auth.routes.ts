import { Router } from "express";
import { handlerLogin, handlerRegister } from "../controller/auth.controller.ts";

const router = Router();
router.post("/register", handlerRegister);
router.post("/login", handlerLogin);

export { router as authRoutes };
