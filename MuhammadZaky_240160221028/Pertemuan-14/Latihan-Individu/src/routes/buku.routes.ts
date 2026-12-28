import { Router } from "express";
import { getDaftar, getDetail, postBuat } from "../controller/buku.controller.ts";

const router = Router();
router.get("/", getDaftar);
router.get("/:id", getDetail);
router.post("/", postBuat);
export default router;
