import { Router } from "express";
import { handlerLogin, handlerRegister } from "../controller/auth.controller.ts";

export const authRoutes = Router();

authRoutes.post("/register", handlerRegister);
authRoutes.post("/login", handlerLogin);
