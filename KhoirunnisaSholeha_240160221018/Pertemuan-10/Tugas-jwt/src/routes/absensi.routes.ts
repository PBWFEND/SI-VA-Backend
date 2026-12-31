import { Router } from "express";
import {
  handlerCreateAbsensi,
  handlerDeleteAbsensi,
  handlerGetAbsensiById,
  handlerGetAllAbsensi,
  handlerGetRekapAbsensi,
  handlerUpdateAbsensi,
} from "../controller/absensi.controller.ts";
import { autentikasiWajib, periksaRole } from "../middleware/auth.middleware.ts";

const router = Router();

router.use(autentikasiWajib);
router.get("/", handlerGetAllAbsensi);
// Ditempatkan sebelum /:id agar "rekap" tidak ditafsirkan sebagai ID absensi.
router.get("/rekap", handlerGetRekapAbsensi);
router.get("/:id", handlerGetAbsensiById);
router.post("/", periksaRole("admin", "pengurus"), handlerCreateAbsensi);
router.patch("/:id", periksaRole("admin", "pengurus"), handlerUpdateAbsensi);
router.delete("/:id", periksaRole("admin"), handlerDeleteAbsensi);

export { router as absensiRoutes };
