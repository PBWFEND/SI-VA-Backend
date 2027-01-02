import { Router } from "express";
import { register, login } from "./auth.controller.js";
import { authLimiter } from "../middleware/rate-limit.middleware.js";
import {
  validateRegister,
  validateLogin,
  handleValidationErrors,
} from "../middleware/validation.middleware.js";

const router = Router();

router.post(
  "/register",
  authLimiter,
  validateRegister,
  handleValidationErrors,
  register,
);

router.post(
  "/login",
  authLimiter,
  validateLogin,
  handleValidationErrors,
  login,
);

export default router;
