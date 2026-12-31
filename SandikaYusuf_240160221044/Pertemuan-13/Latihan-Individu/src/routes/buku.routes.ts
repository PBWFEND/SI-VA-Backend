import { Router } from "express";
import { deleteHapus, getDaftar, getDetail, postBuat } from "../controller/buku.controller.ts";

const router = Router();

router.get("/", getDaftar);
router.get("/:id", getDetail);
router.post("/", postBuat);
router.delete("/:id", deleteHapus);

export default router;
