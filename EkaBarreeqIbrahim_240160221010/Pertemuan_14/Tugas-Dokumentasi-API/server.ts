import { app } from "./app.ts";
const port = Number(process.env.PORT ?? 3014);
app.listen(port, () => {
  console.log(`Server E-Warung Kampus (Pertemuan 14) berjalan di http://localhost:${port}`);
  console.log(`Dokumentasi API: http://localhost:${port}/docs`);
  console.log(`OpenAPI JSON   : http://localhost:${port}/openapi.json`);
});
