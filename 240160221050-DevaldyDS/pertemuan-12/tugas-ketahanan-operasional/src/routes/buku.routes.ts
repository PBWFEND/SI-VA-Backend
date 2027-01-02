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
  handleValidationErrors,
} from "../middleware/validation.middleware.js";
import { postBukuLimiter } from "../middleware/rate-limit.middleware.js";

const router = Router();

router.use(authenticateToken);

router.get("/", validateBukuQuery, handleValidationErrors, getBuku);
router.get("/:id", validateBukuId, handleValidationErrors, getBukuDetail);

router.post(
  "/",
  authorizeRoles("admin"),
  postBukuLimiter,
  validateCreateBuku,
  handleValidationErrors,
  tambahBuku,
);

router.patch(
  "/:id",
  authorizeRoles("admin"),
  validateBukuId,
  validateUpdateBuku,
  handleValidationErrors,
  ubahBuku,
);

router.delete(
  "/:id",
  authorizeRoles("admin"),
  validateBukuId,
  handleValidationErrors,
  hapusBuku,
);

export default router;
