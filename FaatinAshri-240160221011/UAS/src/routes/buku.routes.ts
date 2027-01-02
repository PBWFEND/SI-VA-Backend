import { Router } from "express";
import {
  handlerBuatBuku,
  handlerDaftarBuku,
  handlerDetailBuku,
  handlerHapusBuku,
  handlerPerbaruiBuku,
} from "../controller/buku.controller.ts";
import { wajibAuth, wajibRole } from "../middleware/auth.middleware.ts";

const bukuRoutes = Router();

bukuRoutes.get("/", handlerDaftarBuku);
bukuRoutes.get("/:id", handlerDetailBuku);
bukuRoutes.post("/", wajibAuth, wajibRole("admin"), handlerBuatBuku);
bukuRoutes.patch("/:id", wajibAuth, wajibRole("admin"), handlerPerbaruiBuku);
bukuRoutes.delete("/:id", wajibAuth, wajibRole("admin"), handlerHapusBuku);

export { bukuRoutes };
