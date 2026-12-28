/**
 * Pertemuan 7 — CRUD REST API: Route Layer (E-Warung Kampus)
 * Nama  : Eka Barreeq Ibrahim
 * NIM   : 240160221010
 * Kelas : SI-VA
 */

import { Router } from "express";
import {
  handlerDaftarMenu,
  handlerDetailMenu,
  handlerCreateMenu,
  handlerPatchMenu,
  handlerDeleteMenu,
} from "../controller/menu.controller.ts";

const menuRoutes = Router();

menuRoutes.get("/", handlerDaftarMenu);
menuRoutes.get("/:id", handlerDetailMenu);
menuRoutes.post("/", handlerCreateMenu);
menuRoutes.patch("/:id", handlerPatchMenu);
menuRoutes.delete("/:id", handlerDeleteMenu);

export { menuRoutes };