import { Router } from "express";
import {
  ambilDaftarBuku,
  ambilDetailBuku,
  buatBuku,
} from "../controller/buku.controller.ts";

const router = Router();

router.get("/", ambilDaftarBuku);
router.get("/:id", ambilDetailBuku);
router.post("/", buatBuku);

export default router;