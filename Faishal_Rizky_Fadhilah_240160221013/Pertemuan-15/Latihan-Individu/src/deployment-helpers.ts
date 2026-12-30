/**
 * Modul implementasi Latihan 1–6 P15 (§19):
 * Helper preflight, validasi PORT=70000, pemeriksaan CORS_ORIGIN, graceful shutdown,
 * dan audit struktur Dockerfile multi-stage.
 */
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const tugasDir = path.resolve(__dirname, "../../Tugas-Finalisasi-dan-Deployment");
export const preflightScript = path.join(tugasDir, "scripts", "preflight.ts");
export const envExamplePath = path.join(tugasDir, ".env.example");
export const dockerfilePath = path.join(tugasDir, "Dockerfile");

export { bacaKonfigurasi } from "../../Tugas-Finalisasi-dan-Deployment/src/config/env.ts";
export { createApp } from "../../Tugas-Finalisasi-dan-Deployment/app.ts";

export const jalankanPreflight = (env: NodeJS.ProcessEnv) =>
  spawnSync(process.execPath, ["--experimental-strip-types", preflightScript], {
    env,
    encoding: "utf8",
  });

export const bacaDockerfile = () => readFileSync(dockerfilePath, "utf8");
export const bacaEnvExample = () => readFileSync(envExamplePath, "utf8");
