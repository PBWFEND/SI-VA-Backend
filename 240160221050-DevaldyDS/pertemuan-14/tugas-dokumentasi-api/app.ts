import express from "express";
import { beriRequestId, catatAkses } from "./src/middleware/request-context.middleware.js";
import { securityHeaders, corsMiddleware } from "./src/middleware/security.middleware.js";
import { notFoundHandler } from "./src/middleware/not-found.middleware.js";
import { errorHandler } from "./src/errors/error-handler.js";
import authRoutes from "./src/auth/auth.routes.js";
import bukuRoutes from "./src/routes/buku.routes.js";
import docsRoutes from "./src/docs/docs.routes.js";

const app = express();

app.use(beriRequestId);
app.use(catatAkses);
app.use(securityHeaders);
app.use(corsMiddleware);
app.use(express.json({ limit: "10kb" }));

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "API berjalan dengan baik",
    requestId: req.requestId ?? "-",
  });
});

app.use(docsRoutes);
app.use("/buku", bukuRoutes);
app.use("/auth", authRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
