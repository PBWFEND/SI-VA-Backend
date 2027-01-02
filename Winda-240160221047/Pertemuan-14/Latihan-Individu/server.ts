import { app } from "./app.ts";

const port = Number(process.env.PORT) || 3014;

app.listen(port, () => {
  process.stdout.write(`Server berjalan pada http://localhost:${port}\n`);
  process.stdout.write(`Dokumentasi tersedia pada http://localhost:${port}/docs\n`);
});