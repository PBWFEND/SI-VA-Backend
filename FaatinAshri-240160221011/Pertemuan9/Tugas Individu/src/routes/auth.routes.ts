import { Router } from "express";
import {
  handlerRegister,
  handlerLogin,
} from "../controller/auth.controller.ts";

const router = Router();

router.post("/register", handlerRegister);
router.post("/login", handlerLogin);

export default router;
