import { Router } from "express";
import {
  handlerDaftarPengguna,
  handlerCreatePengguna,
  handlerDeletePengguna,
} from "../controller/pengguna.controller.ts";

const penggunaRoutes = Router();

penggunaRoutes.get("/", handlerDaftarPengguna);
penggunaRoutes.post("/", handlerCreatePengguna);
penggunaRoutes.delete("/:nim", handlerDeletePengguna);

export { penggunaRoutes };
