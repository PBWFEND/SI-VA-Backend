import { ensureSeedUsers, app } from "./latihan-10.ts";
import { getJwtSecret } from "./token.service.ts";

// Validasi secret sebelum server menerima request.
getJwtSecret();
await ensureSeedUsers();

const port = Number(process.env.PORT ?? 3010);
app.listen(port, () => {
  console.log(`Server Latihan Individu Pertemuan 10 berjalan di http://localhost:${port}`);
});
