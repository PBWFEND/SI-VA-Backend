import { Router } from "express";
import {
  deleteBuku,
  getDaftarBuku,
  getDetailBuku,
  patchBuku,
  postBuku,
} from "../controller/buku.controller.js";

const bukuRoutes = Router();

bukuRoutes.get("/", getDaftarBuku);
bukuRoutes.get("/:id", getDetailBuku);
bukuRoutes.post("/", postBuku);
bukuRoutes.patch("/:id", patchBuku);
bukuRoutes.delete("/:id", deleteBuku);

export default bukuRoutes;
