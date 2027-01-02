import { Router } from "express";
import {
  getSemuaBuku,
  getBukuById,
  postBuku,
  patchBuku,
  deleteBuku,
} from "../controller/buku.controller.ts";
import {
  validasiBuku,
  validasiIdBuku,
} from "../middleware/validation.middleware.ts";

const router = Router();

router.get("/", getSemuaBuku);
router.get("/:id", validasiIdBuku, getBukuById);
router.post("/", validasiBuku, postBuku);
router.patch("/:id", validasiIdBuku, patchBuku);
router.delete("/:id", validasiIdBuku, deleteBuku);

export default router;