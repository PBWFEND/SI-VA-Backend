import { Router } from "express";
import { bukuController } from "../controller/buku.controller.ts";
import { autentikasiWajib, periksaRole } from "../middleware/auth.middleware.ts";

const router = Router();

router.get("/", bukuController.getAll);
router.get("/:id", bukuController.getById);
router.post("/", autentikasiWajib, periksaRole("dosen", "staf"), bukuController.create);
router.patch("/:id", autentikasiWajib, periksaRole("dosen", "staf"), bukuController.update);
router.delete("/:id", autentikasiWajib, periksaRole("dosen", "staf"), bukuController.delete);

export default router;
export { router };
