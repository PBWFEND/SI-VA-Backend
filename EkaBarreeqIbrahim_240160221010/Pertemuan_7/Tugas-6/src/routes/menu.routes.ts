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
