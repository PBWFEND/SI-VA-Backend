/**
 * Modul implementasi Latihan 5 P12 (§17.5):
 * Helper simulasi uncaughtException dan unhandledRejection melalui child process terisolasi.
 */
import { spawnSync } from "node:child_process";

export const simulasiUncaughtException = () =>
  spawnSync(
    process.execPath,
    [
      "--input-type=module",
      "-e",
      `process.on('uncaughtException', (err) => { console.log(JSON.stringify({ event: 'uncaughtException', msg: err.message })); process.exit(1); }); throw new Error('state rusak');`,
    ],
    { encoding: "utf8" }
  );

export const simulasiUnhandledRejection = () =>
  spawnSync(
    process.execPath,
    [
      "--input-type=module",
      "-e",
      `process.on('unhandledRejection', (err) => { console.log(JSON.stringify({ event: 'unhandledRejection', msg: err.message })); }); Promise.reject(new Error('gagal async')); setTimeout(() => { console.log('ALIVE'); process.exit(0); }, 50);`,
    ],
    { encoding: "utf8" }
  );
