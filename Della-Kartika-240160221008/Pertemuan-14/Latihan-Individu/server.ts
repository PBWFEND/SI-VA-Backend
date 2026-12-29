/**
 * Latihan Individu Pertemuan 14 — Proses server pada port 3014.
 */

import { app } from "./app.ts";

const port = 3014;

app.listen(port, () => {
  process.stdout.write(`server berjalan pada http://localhost:${port}\n`);
  process.stdout.write(`dokumentasi tersedia pada http://localhost:${port}/docs\n`);
});
