
import { Router } from "express";
import {
  getBuku,
  getBukuDetail,
  tambahBuku,
  ubahBuku,
  hapusBuku,
} from "../controller/buku.controller.ts";

import { authenticate } from "../middleware/auth.middleware.ts";
import { authorize } from "../middleware/role.middleware.ts";

const router = Router();

// Semua endpoint buku wajib login
router.use(authenticate);

// Mahasiswa, staf, dan admin boleh melihat buku
router.get("/", getBuku);
router.get("/:id", getBukuDetail);

// Staf dan admin boleh menambah serta mengubah buku
router.post("/", authorize("staf", "admin"), tambahBuku);
router.patch("/:id", authorize("staf", "admin"), ubahBuku);

// Hanya admin boleh menghapus buku
router.delete("/:id", authorize("admin"), hapusBuku);

export default router;
