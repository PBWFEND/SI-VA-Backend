import { Router } from "express";
import {
  deleteBuku,
  getBuku,
  getBukuDetail,
  postBuku,
} from "../controller/buku.controller.js";

const router = Router();

router.get("/", getBuku);
router.get("/:id", getBukuDetail);
router.post("/", postBuku);
router.delete("/:id", deleteBuku);

export default router;
