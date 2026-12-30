import { app } from "./app.ts";
import { bacaKonfigurasi } from "./src/config/env.ts";

const config = bacaKonfigurasi();

const server = app.listen(config.port, () => {
  console.log(JSON.stringify({ level: "info", message: "Server P15 berjalan", port: config.port, env: config.nodeEnv }));
});

let shuttingDown = false;
const gracefulShutdown = (signal: string) => {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(JSON.stringify({ level: "warn", message: "Menerima sinyal shutdown", signal, batasTutupMs: config.batasTutupMs }));

  server.close(() => {
    console.log(JSON.stringify({ level: "info", message: "Server berhenti dengan bersih" }));
    process.exit(0);
  });

  setTimeout(() => {
    console.error(JSON.stringify({ level: "error", message: "Batas waktu shutdown tercapai, memaksa berhenti" }));
    process.exit(1);
  }, config.batasTutupMs).unref();
};

process.on("SIGINT", () => gracefulShutdown("SIGINT"));
process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
