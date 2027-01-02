import { spawnSync } from "node:child_process";

const hasil = spawnSync(
  process.execPath,
  [
    "./node_modules/prisma/build/index.js",
    "migrate",
    "deploy",
  ],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      NODE_ENV: "test",
      DATABASE_URL: "file:./data/test.db",
    },
  },
);

if (hasil.error) {
  console.error("Gagal menjalankan migrasi database pengujian:", hasil.error);
  process.exit(1);
}

process.exit(hasil.status ?? 1);
