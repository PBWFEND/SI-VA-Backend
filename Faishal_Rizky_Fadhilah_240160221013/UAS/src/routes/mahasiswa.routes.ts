import { Router } from "express";
import * as mahasiswaController from "../controllers/mahasiswa.controller.ts";
import { requireAuth, requireRole } from "../middleware/auth.middleware.ts";

const router = Router();

router.use(requireAuth);
router.get("/", mahasiswaController.getAll);
router.get("/:nim", mahasiswaController.getByNim);
router.post("/", requireRole("admin", "staf"), mahasiswaController.create);
router.patch("/:nim", requireRole("admin", "staf"), mahasiswaController.update);
router.delete("/:nim", requireRole("admin"), mahasiswaController.remove);

export default router;
