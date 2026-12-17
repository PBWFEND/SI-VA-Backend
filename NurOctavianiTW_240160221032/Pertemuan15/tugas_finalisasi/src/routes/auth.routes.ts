import { Router } from "express";
import { authController } from "../controller/auth.controller.ts";
import { pembatasiKetat } from "../middleware/security.middleware.ts";

const router = Router();

router.use(pembatasiKetat);
router.post("/register", authController.register);
router.post("/login", authController.login);

export { router as authRoutes };
export default router;
