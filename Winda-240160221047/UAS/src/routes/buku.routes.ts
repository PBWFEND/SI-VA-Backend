import { Router } from "express";
import {
  ambilDaftarBuku,
  ambilDetailBuku,
  buatBuku,
  perbaruiBuku,
  hapusDataBuku,
} from "../controller/buku.controller.ts";

const router = Router();

router.get("/", ambilDaftarBuku);
router.get("/:id", ambilDetailBuku);
router.post("/", buatBuku);
router.patch("/:id", perbaruiBuku);
router.delete("/:id", hapusDataBuku);

export default router;