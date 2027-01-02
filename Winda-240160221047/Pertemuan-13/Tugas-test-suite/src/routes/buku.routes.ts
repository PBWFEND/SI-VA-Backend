
import { Router } from "express";
import {
  tampilkanBuku,
  detailBuku,
  buatBuku
} from "../controllers/buku.controller.ts";

const router = Router();

router.get("/", tampilkanBuku);
router.get("/:id", detailBuku);
router.post("/", buatBuku);

export default router;
