import express, { type Request, type Response } from "../../Pertemuan-8/uts/240160221013-faishal-rizky-fadhilah/node_modules/express/index.js";
import { cekKesiapan, type ReadinessCheck } from "./src/health/kesiapan.ts";

export const createApp = (checkDb: ReadinessCheck = async () => true) => {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json());

  // Liveness probe: selalu 200 selama proses masih hidup
  app.get("/health", (_req: Request, res: Response) => {
    res.status(200).json({ success: true, status: "alive" });
  });

  // Readiness probe: 200 bila siap, 503 bila dependensi belum siap
  app.get("/ready", async (_req: Request, res: Response) => {
    const result = await cekKesiapan(checkDb);
    res.status(result.status).json({
      success: result.ready,
      status: result.ready ? "ready" : "not_ready",
      message: result.message,
    });
  });

  return app;
};

export const app = createApp();
export default app;
