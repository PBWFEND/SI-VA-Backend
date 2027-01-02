import { Router } from "express";

import {
  daftarBuku,
  ambilBuku,
  buatBuku,
} from "../controller/buku.controller.ts";

const router = Router();

router.get("/", daftarBuku);
router.get("/:id", ambilBuku);
router.post("/", buatBuku);

export default router;
