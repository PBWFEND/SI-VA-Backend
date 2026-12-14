import "dotenv/config";
import express from "express";
import authRoutes from "./routes/auth.routes";
import protectedRoutes from "./routes/protected.routes";

const app = express();

app.use(express.json());

app.get("/", (_req, res) => {
  res.json({
    message: "API Pertemuan 10 - JWT Authorization",
  });
});

app.use("/auth", authRoutes);
app.use("/protected", protectedRoutes);

export default app;