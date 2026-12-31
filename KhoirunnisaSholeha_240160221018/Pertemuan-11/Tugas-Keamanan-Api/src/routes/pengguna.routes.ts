import { Router } from "express";
import { handlerListPengguna, handlerUpdateRole } from "../controller/pengguna.controller.ts";
import { autentikasiWajib, periksaRole } from "../middleware/auth.middleware.ts";

const router = Router();

router.use(autentikasiWajib, periksaRole("admin"));
router.get("/", handlerListPengguna);
router.patch("/:id/role", handlerUpdateRole);

export { router as penggunaRoutes };
