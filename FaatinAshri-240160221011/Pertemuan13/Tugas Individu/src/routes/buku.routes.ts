import { Router } from "express";
import {
  handlerBuatBuku,
  handlerDaftarBuku,
  handlerDetailBuku,
} from "../controller/buku.controller.ts";

const bukuRoutes = Router();

// Handler async pada Express 5 meneruskan rejection ke error handler terpusat,
// sehingga route tidak perlu membungkus setiap handler dengan try/catch.
bukuRoutes.get("/", handlerDaftarBuku);
bukuRoutes.get("/:id", handlerDetailBuku);
bukuRoutes.post("/", handlerBuatBuku);

export { bukuRoutes };
