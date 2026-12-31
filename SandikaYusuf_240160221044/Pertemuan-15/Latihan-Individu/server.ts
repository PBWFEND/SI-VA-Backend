import { app } from "./app.ts";
import { ambilKonfigurasi } from "./src/config/env.ts";

const cfg = ambilKonfigurasi();
const server = app.listen(cfg.port, () => {
  console.log(JSON.stringify({
    waktu: new Date().toISOString(),
    tingkat: "info",
    pesan: "server latihan berjalan",
    port: cfg.port,
    lingkungan: cfg.lingkungan,
    batasTutupMs: cfg.batasTutupMs,
  }));
});

let menutup = false;
const tutupDenganAman = (sinyal: string) => {
  if (menutup) return;
  menutup = true;
  console.log(JSON.stringify({ waktu: new Date().toISOString(), tingkat: "info", pesan: "sinyal diterima", sinyal }));
  const timer = setTimeout(() => {
    console.error(JSON.stringify({ waktu: new Date().toISOString(), tingkat: "error", pesan: "batas waktu shutdown tercapai", sinyal }));
    process.exit(1);
  }, cfg.batasTutupMs);
  timer.unref();
  server.close(() => {
    clearTimeout(timer);
    console.log(JSON.stringify({ waktu: new Date().toISOString(), tingkat: "info", pesan: "server berhenti bersih", sinyal }));
    process.exit(0);
  });
};

process.on("SIGINT", () => tutupDenganAman("SIGINT"));
process.on("SIGTERM", () => tutupDenganAman("SIGTERM"));
