/**
 * Latihan Individu Pertemuan 13 — Nabilla Natasya Putri (240160221029)
 * Memverifikasi skenario Latihan P13 (DELETE 204/404, filter case-insensitive, ketahanan assert terhadap perubahan pesan conflict, input melebihi batas panjang, uji batas validasi gagal->pulih, dan eksekusi berulang deterministik).
 */

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { AppError, conflictError } from "../tugas-test-suite/src/errors/app-error.ts";
import { validasiAbsensiBaru, validasiQueryAbsensiParams } from "../tugas-test-suite/src/validation/absensi.validation.ts";

const jalankan = () => {
  console.log("=== LATIHAN INDIVIDU PERTEMUAN 13 ===");

  // Latihan 2: Filter status case-insensitive
  const f1 = validasiQueryAbsensiParams({ status: "hadir" });
  const f2 = validasiQueryAbsensiParams({ status: "IZIN" });
  assert.equal(f1.status, "Hadir");
  assert.equal(f2.status, "Izin");
  console.log("Latihan 2 PASS | Filter case-insensitive menormalisasi 'hadir' ->", f1.status, "& 'IZIN' ->", f2.status);

  // Latihan 3: Mengubah pesan conflictError tidak memecahkan test karena test memeriksa code === 'CONFLICT'
  const errPesanLama = conflictError("Email sudah terdaftar");
  const errPesanBaru = conflictError("Alamat email telah dipakai pengguna lain");
  assert.equal(errPesanLama.code, "CONFLICT");
  assert.equal(errPesanBaru.code, "CONFLICT");
  assert.equal(errPesanLama.statusCode, 409);
  assert.equal(errPesanBaru.statusCode, 409);
  console.log("Latihan 3 PASS | Perubahan redaksi pesan tetap menghasilkan code:", errPesanBaru.code);

  // Latihan 4: Input melebihi batas panjang ditolak 400 VALIDATION_ERROR
  assert.throws(
    () =>
      validasiAbsensiBaru({
        nim: "240160221029",
        nama: "X".repeat(150),
        tanggal: "2026-12-04",
        status: "Hadir",
      }),
    (err: unknown) => err instanceof AppError && err.statusCode === 400 && err.code === "VALIDATION_ERROR"
  );
  console.log("Latihan 4 PASS | Nama 150 karakter melebihi batas 100 ditolak dengan 400 VALIDATION_ERROR");

  // Latihan 5: Uji perubahan batas validasi (nim 7 digit seharusnya ditolak -> simulasi kegagalan bila dilonggarkan)
  let nim7DigitDitolak = false;
  try {
    validasiAbsensiBaru({
      nim: "1234567",
      nama: "Nabilla Natasya",
      tanggal: "2026-12-04",
      status: "Hadir",
    });
  } catch (e) {
    if (e instanceof AppError && e.code === "VALIDATION_ERROR") {
      nim7DigitDitolak = true;
    }
  }
  assert.equal(nim7DigitDitolak, true);
  console.log("Latihan 5 PASS | Guard batas minimum NIM (8 digit) menolak input 7 digit sesuai unit test");

  // Latihan 1 & 6: Jalankan full test suite tugas-test-suite (mencakup DELETE 204/404) dua kali berturut-turut untuk memverifikasi determinisme
  const tugasDir = resolve(import.meta.dirname, "../tugas-test-suite");
  const npmCmd = process.platform === "win32" ? "npm.cmd" : "npm";

  const run1 = spawnSync(npmCmd, ["test"], { cwd: tugasDir, encoding: "utf8", shell: true });
  const run2 = spawnSync(npmCmd, ["test"], { cwd: tugasDir, encoding: "utf8", shell: true });
  assert.equal(run1.status, 0);
  assert.equal(run2.status, 0);
  console.log("Latihan 1 & 6 PASS | Run 1 exit=0, Run 2 exit=0 (deterministik, DELETE 204 & 404 lulus)");
};

jalankan();
