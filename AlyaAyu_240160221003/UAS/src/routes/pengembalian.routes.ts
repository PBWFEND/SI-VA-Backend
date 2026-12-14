import { Router } from "express";
import { getAllPengembalian } from "../controller/peminjaman.controller.ts";
import { autentikasiWajib } from "../middleware/auth.middleware.ts";

const router = Router();

router.use(autentikasiWajib);
router.get("/", getAllPengembalian);

export { router as pengembalianRoutes };
export default router;
