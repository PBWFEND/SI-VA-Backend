import { Router } from "express";
import {
  handlerCreateAnggota,
  handlerDeleteAnggota,
  handlerGetAllAnggota,
  handlerGetAnggotaById,
  handlerUpdateAnggota,
} from "../controller/anggota.controller.ts";
import { autentikasiWajib, periksaRole } from "../middleware/auth.middleware.ts";

const router = Router();

router.use(autentikasiWajib);
router.get("/", handlerGetAllAnggota);
router.get("/:id", handlerGetAnggotaById);
router.post("/", periksaRole("admin", "pengurus"), handlerCreateAnggota);
router.patch("/:id", periksaRole("admin", "pengurus"), handlerUpdateAnggota);
router.delete("/:id", periksaRole("admin"), handlerDeleteAnggota);

export { router as anggotaRoutes };
