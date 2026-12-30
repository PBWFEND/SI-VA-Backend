/**
 * Modul implementasi Latihan 6 P13 (§19.6):
 * Runner eksekusi suite test secara berulang untuk membuktikan determinisme hasil.
 */
import { spawnSync } from "node:child_process";

export const jalankanTestBersih = (testFilePath: string) => {
  const cleanEnv = { ...process.env };
  delete cleanEnv.NODE_TEST_CONTEXT;
  return spawnSync(
    process.execPath,
    ["--test", "--test-reporter=spec", "--experimental-strip-types", testFilePath],
    { env: cleanEnv, encoding: "utf8" }
  );
};
