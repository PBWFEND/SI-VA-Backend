import { Router } from "express";
import { susunKesiapan } from "../health/kesiapan.js";

const healthRoutes = Router();
const mulaiPadaMs = Date.now();

healthRoutes.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    status: "hidup",
    requestId: req.requestId ?? "-",
  });
});

healthRoutes.get("/ready", (req, res) => {
  const kesiapan = susunKesiapan(process.env, mulaiPadaMs);
  const siap = kesiapan.status === "siap";
  res.status(siap ? 200 : 503).json({
    success: siap,
    data: kesiapan,
    requestId: req.requestId ?? "-",
  });
});

export default healthRoutes;
