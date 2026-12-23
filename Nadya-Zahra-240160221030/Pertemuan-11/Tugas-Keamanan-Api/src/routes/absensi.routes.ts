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
import { buatPembatasiWriteBisnis } from "../middleware/security.middleware.ts";

export const buatAbsensiRoutes = (): Router => {
  const router = Router();
  const writeLimiter = buatPembatasiWriteBisnis();

  router.use(autentikasiWajib);
  router.get("/", handlerGetAllAbsensi);
  // Ditempatkan sebelum /:id agar "rekap" tidak ditafsirkan sebagai ID absensi.
  router.get("/rekap", handlerGetRekapAbsensi);
  router.get("/:id", handlerGetAbsensiById);
  router.post("/", periksaRole("admin", "pengurus"), writeLimiter, handlerCreateAbsensi);
  router.patch("/:id", periksaRole("admin", "pengurus"), handlerUpdateAbsensi);
  router.delete("/:id", periksaRole("admin"), handlerDeleteAbsensi);

  return router;
};
