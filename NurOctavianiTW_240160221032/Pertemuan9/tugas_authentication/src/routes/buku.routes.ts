import { Router } from "express";
import { bukuController } from "../controller/buku.controller.ts";

const router = Router();

router.get("/", bukuController.getAll);
router.get("/:id", bukuController.getById);
router.post("/", bukuController.create);
router.patch("/:id", bukuController.update);
router.delete("/:id", bukuController.delete);

export default router;
export { router };
