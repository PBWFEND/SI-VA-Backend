import { Router } from "express";
import { absensiController } from "../controller/absensi.controller.ts";

const router = Router();

router.get("/", absensiController.getAll);
router.get("/:id", absensiController.getById);
router.post("/", absensiController.create);
router.patch("/:id", absensiController.update);
router.delete("/:id", absensiController.delete);

export { router as absensiRoutes };
export default router;
