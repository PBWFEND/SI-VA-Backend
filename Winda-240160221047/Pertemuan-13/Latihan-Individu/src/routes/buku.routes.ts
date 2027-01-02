
import { Router } from "express";

import {
  handlerDaftarBuku,
  handlerDetailBuku,
  handlerBuatBuku,
  hapusBukuController,
} from "../controllers/buku.controller.ts";

const bukuRoutes = Router();

bukuRoutes.get("/", handlerDaftarBuku);
bukuRoutes.get("/:id", handlerDetailBuku);
bukuRoutes.post("/", handlerBuatBuku);
bukuRoutes.delete("/:id", hapusBukuController);

export { bukuRoutes };
