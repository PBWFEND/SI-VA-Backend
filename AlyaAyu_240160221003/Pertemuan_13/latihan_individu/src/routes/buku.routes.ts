import { Router } from "express";
import {
  handlerBuatBuku,
  handlerDaftarBuku,
  handlerDetailBuku,
  handlerHapusBuku,
} from "../controller/buku.controller.ts";

const bukuRoutes = Router();

bukuRoutes.get("/", handlerDaftarBuku);
bukuRoutes.get("/:id", handlerDetailBuku);
bukuRoutes.post("/", handlerBuatBuku);
bukuRoutes.delete("/:id", handlerHapusBuku);

export { bukuRoutes };
