import { ambilKonfigurasi } from "./src/config/env.ts";
import { buatApp } from "./app.ts";
const konfigurasi = ambilKonfigurasi();
const server = buatApp(konfigurasi, Date.now()).listen(konfigurasi.port, () => {
  console.log(JSON.stringify({ waktu: new Date().toISOString(), tingkat: "info", pesan: "server berjalan", port: konfigurasi.port, lingkungan: konfigurasi.lingkungan, versi: konfigurasi.versi }));
});
const tutupDenganAman = (sinyal: string) => {
  const batas = setTimeout(() => process.exit(1), 10_000);
  batas.unref();
  server.close(() => { clearTimeout(batas); process.exit(0); });
};
process.on("SIGINT", () => tutupDenganAman("SIGINT"));
process.on("SIGTERM", () => tutupDenganAman("SIGTERM"));
