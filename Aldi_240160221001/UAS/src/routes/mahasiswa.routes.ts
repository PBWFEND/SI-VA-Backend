import { Router } from "express";
import { getAll, getById, create, update, remove } from "../controller/mahasiswa.controller.ts";
import { authenticateToken, authorizeRoles } from "../middleware/auth.middleware.ts";
import { validateMahasiswaBody, validateQuerySearch } from "../middleware/validation.middleware.ts";

const router = Router();

router.use(authenticateToken);

router.get("/", validateQuerySearch, getAll);
router.get("/:id", getById);
router.post("/", authorizeRoles("ADMIN", "DOSEN", "STAF"), validateMahasiswaBody, create);
router.put("/:id", authorizeRoles("ADMIN", "DOSEN", "STAF"), update);
router.delete("/:id", authorizeRoles("ADMIN"), remove);

export default router;
