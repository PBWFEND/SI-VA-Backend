import { Router } from "express";
import {
  handlerDaftarPesanan,
  handlerDetailPesanan,
  handlerCreatePesanan,
  handlerPatchStatusPesanan,
  handlerDeletePesanan,
} from "../controller/pesanan.controller.ts";

const pesananRoutes = Router();

pesananRoutes.get("/", handlerDaftarPesanan);
pesananRoutes.get("/:id", handlerDetailPesanan);
pesananRoutes.post("/", handlerCreatePesanan);
pesananRoutes.patch("/:id", handlerPatchStatusPesanan);
pesananRoutes.delete("/:id", handlerDeletePesanan);

export { pesananRoutes };