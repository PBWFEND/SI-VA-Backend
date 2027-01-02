
import express from "express";
import { requestContext } from "./src/middleware/request-context.middleware.ts";
import { notFoundMiddleware } from "./src/middleware/not-found.middleware.ts";
import { errorHandler } from "./src/errors/error-handler.ts";
import bukuRoutes from "./src/routes/buku.routes.ts";
import healthRoutes from "./src/routes/health.routes.ts";
import docsRoutes from "./src/routes/docs.routes.ts";

export const app = express();

app.disable("x-powered-by");

app.use(requestContext);
app.use(express.json({ limit: "100kb" }));

app.use(docsRoutes);
app.use(healthRoutes);
app.use("/api/buku", bukuRoutes);

// Endpoint simulasi request lambat untuk pengujian SIGTERM.
// Endpoint ini hanya aktif di lingkungan selain production.
if (process.env.NODE_ENV !== "production") {
  app.get("/__test/slow", (_req, res) => {
    setTimeout(() => {
      res.status(200).json({
        status: "selesai",
        pesan: "Request lambat berhasil diselesaikan",
      });
    }, 5000);
  });
}

app.use(notFoundMiddleware);
app.use(errorHandler);

export default app;
