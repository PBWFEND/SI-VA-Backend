import express from "express";
import { beriRequestId } from "./src/middleware/request-context.middleware.js";
import { notFoundHandler } from "./src/middleware/not-found.middleware.js";
import { errorHandler } from "./src/errors/error-handler.js";
import healthRoutes from "./src/routes/health.routes.js";

const app = express();

app.use(beriRequestId);
app.use(express.json({ limit: "10kb" }));

app.use(healthRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export { app };
export default app;
