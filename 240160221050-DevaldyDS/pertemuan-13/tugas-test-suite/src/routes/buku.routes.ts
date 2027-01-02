import { Router } from "express";
import {
  getBuku,
  getBukuDetail,
  tambahBuku,
  ubahBuku,
  hapusBuku,
} from "../controller/buku.controller.js";
import {
  authenticateToken,
  authorizeRoles,
} from "../middleware/auth.middleware.js";
import {
  validateBukuId,
  validateBukuQuery,
  validateCreateBuku,
  validateUpdateBuku,
} from "../middleware/validation.middleware.js";
import { postBukuLimiter } from "../middleware/rate-limit.middleware.js";

const router = Router();

router.use(authenticateToken);

router.get("/", validateBukuQuery, getBuku);
router.get("/:id", validateBukuId, getBukuDetail);

router.post(
  "/",
  authorizeRoles("admin"),
  postBukuLimiter,
  validateCreateBuku,
  tambahBuku,
);

router.patch(
  "/:id",
  authorizeRoles("admin"),
  validateBukuId,
  validateUpdateBuku,
  ubahBuku,
);

router.delete(
  "/:id",
  authorizeRoles("admin"),
  validateBukuId,
  hapusBuku,
);

export default router;
