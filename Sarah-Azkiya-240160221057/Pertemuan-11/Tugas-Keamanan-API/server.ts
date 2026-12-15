import "dotenv/config";
import { app } from "./app.ts";
import { getJwtSecret } from "./src/middleware/auth.middleware.ts";

// Validasi keberadaan JWT_SECRET sebelum membuka port
getJwtSecret();

const port = Number(process.env.PORT ?? 3011);

app.listen(port, () => {
  console.log(`Server Pertemuan 11 berjalan di http://localhost:${port}`);
});
