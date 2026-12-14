import { Router } from "express";
import {
  createPeminjaman,
  createPengembalian,
  getAllPeminjaman,
  getPeminjamanById,
} from "../controller/peminjaman.controller.ts";
import { autentikasiWajib, periksaRole } from "../middleware/auth.middleware.ts";

const router = Router();

router.use(autentikasiWajib);

router.get("/", getAllPeminjaman);
router.get("/:id", getPeminjamanById);
router.post("/", periksaRole("dosen", "staf"), createPeminjaman);
router.post("/:id/pengembalian", periksaRole("dosen", "staf"), createPengembalian);

export { router as peminjamanRoutes };
export default router;
