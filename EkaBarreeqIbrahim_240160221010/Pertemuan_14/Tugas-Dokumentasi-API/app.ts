import express, { type Request, type Response } from "express";
import { docsRoutes } from "./src/routes/docs.routes.ts";
import { menuRoutes } from "./src/routes/menu.routes.ts";
import { beriRequestId, type RequestBerId } from "./src/middleware/request-context.middleware.ts";
import { tanganiTidakDitemukan } from "./src/middleware/not-found.middleware.ts";
import { errorHandler } from "./src/errors/error-handler.ts";
const app = express();
app.disable("x-powered-by");
app.use(beriRequestId);
app.use(express.json({ limit: "100kb" }));
app.get("/health", (request: Request, response: Response) => {
  response.status(200).json({ success: true, data: { status: "up" }, requestId: (request as RequestBerId).requestId ?? "-" });
});
app.use(docsRoutes);
app.use("/api/menu", menuRoutes);
app.use(tanganiTidakDitemukan);
app.use(errorHandler);
export { app };
