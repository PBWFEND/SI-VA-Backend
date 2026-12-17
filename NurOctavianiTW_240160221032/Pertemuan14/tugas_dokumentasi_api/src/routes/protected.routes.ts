import { Router } from "express";
import { protectedController } from "../controller/protected.controller.ts";
import { autentikasiWajib, periksaRole } from "../middleware/auth.middleware.ts";

const router = Router();

router.use(autentikasiWajib);

router.get("/me", protectedController.getMe);
router.get("/petugas", periksaRole("admin", "petugas"), protectedController.getAreaPetugas);
router.get("/pengguna", periksaRole("admin"), protectedController.getDaftarPengguna);

export { router as protectedRoutes };
export default router;
