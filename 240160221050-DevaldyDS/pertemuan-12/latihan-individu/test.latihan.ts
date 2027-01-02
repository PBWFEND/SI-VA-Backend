/**
 * Pengujian Latihan Individu — Pertemuan 12 (Fauzan Zainul Arifin - 240160221014)
 * Menjalankan dan membuktikan seluruh 6 instruksi resmi bagian 17.
 */

import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import {
  AppError,
  buatLogger,
  buatServerLatihan,
  forbiddenError,
  notFoundError,
  petakanError,
  validasiPort,
  type TingkatLog,
} from "./latihan-12.ts";

const jalankan = async () => {
  const catatanLog: Array<{ tingkat: TingkatLog; teks: string }> = [];
  const loggerDebug = buatLogger("debug", (tingkat, teks) =>
    catatanLog.push({ tingkat, teks }),
  );
  const server = buatServerLatihan(loggerDebug);

  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    console.log(
      "=== LATIHAN 1: GET /api/buku/:id DENGAN AppError NOT_FOUND ===",
    );
    const resBukuAda = await fetch(`${baseUrl}/api/buku/1`);
    assert.equal(resBukuAda.status, 200);
    console.log(
      "GET /api/buku/1 ->",
      resBukuAda.status,
      await resBukuAda.json(),
    );

    const resBukuTidakAda = await fetch(`${baseUrl}/api/buku/999`);
    const body404 = (await resBukuTidakAda.json()) as Record<string, unknown>;
    assert.equal(resBukuTidakAda.status, 404);
    assert.equal(body404.code, "NOT_FOUND");
    assert.ok(resBukuTidakAda.headers.get("x-request-id"));
    console.log("GET /api/buku/999 ->", resBukuTidakAda.status, body404);

    console.log("\n=== LATIHAN 2: KODE ERROR BARU FORBIDDEN ===");
    const errForbidden = forbiddenError(
      "Role MAHASISWA dilarang menghapus data",
    );
    assert.ok(errForbidden instanceof AppError);
    assert.deepEqual(petakanError(errForbidden), {
      statusCode: 403,
      code: "FORBIDDEN",
      message: "Role MAHASISWA dilarang menghapus data",
    });
    const resForbidden = await fetch(`${baseUrl}/api/buku/1`, {
      method: "DELETE",
    });
    const body403 = (await resForbidden.json()) as Record<string, unknown>;
    assert.equal(resForbidden.status, 403);
    assert.equal(body403.code, "FORBIDDEN");
    console.log("DELETE /api/buku/1 ->", resForbidden.status, body403);

    console.log(
      "\n=== LATIHAN 3: PERBANDINGAN LOG_LEVEL=warn VS LOG_LEVEL=debug ===",
    );
    const logDebug: string[] = [];
    const lDebug = buatLogger("debug", (_t, teks) => logDebug.push(teks));
    lDebug.debug("pesan debug");
    lDebug.info("pesan info");
    lDebug.warn("pesan warn");
    lDebug.error("pesan error");

    const logWarn: string[] = [];
    const lWarn = buatLogger("warn", (_t, teks) => logWarn.push(teks));
    lWarn.debug("pesan debug");
    lWarn.info("pesan info");
    lWarn.warn("pesan warn");
    lWarn.error("pesan error");

    assert.equal(logDebug.length, 4);
    assert.equal(logWarn.length, 2);
    console.log(
      "Jumlah baris LOG_LEVEL=debug:",
      logDebug.length,
      "(debug, info, warn, error)",
    );
    console.log(
      "Jumlah baris LOG_LEVEL=warn :",
      logWarn.length,
      "(warn, error saja; debug & info hilang)",
    );

    console.log("\n=== LATIHAN 4: REDAKSI FIELD password ===");
    const logRedaksi: string[] = [];
    const lRedaksi = buatLogger("info", (_t, teks) => logRedaksi.push(teks));
    lRedaksi.info("percobaan login", {
      email: "fauzan@example.com",
      password: "RahasiaSuperKuat123!",
      nested: { token: "jwt.palsu.untuk.uji", authorization: "Bearer abc" },
    });
    const parsedRedaksi = JSON.parse(logRedaksi[0]) as Record<string, any>;
    assert.equal(parsedRedaksi.password, "[REDACTED]");
    assert.equal(parsedRedaksi.nested.token, "[REDACTED]");
    assert.equal(parsedRedaksi.nested.authorization, "[REDACTED]");
    console.log("Log hasil redaksi:", logRedaksi[0]);

    console.log("\n=== LATIHAN 5: uncaughtException VS unhandledRejection ===");
    console.log(
      "Penjelasan: uncaughtException meninggalkan state proses dalam kondisi tidak pasti/rusak sehingga wajib dihentikan; " +
        "unhandledRejection menandakan satu operasi async gagal sehingga dicatat dan dapat ditangani hati-hati (meski di produksi modern sering dipertimbangkan restart terkendali).",
    );

    console.log("\n=== LATIHAN 6: CONTOH NILAI ENVIRONMENT SALAH ===");
    let pesanErrorEnv = "";
    try {
      validasiPort("abc");
    } catch (error) {
      pesanErrorEnv = error instanceof Error ? error.message : String(error);
    }
    assert.match(pesanErrorEnv, /PORT/);
    assert.match(pesanErrorEnv, /abc/);
    console.log("Input PORT=abc -> Error startup:", pesanErrorEnv);

    // Pastikan helper notFoundError bekerja
    assert.equal(notFoundError("x").statusCode, 404);

    console.log("\nSEMUA 6 LATIHAN INDIVIDU BERHASIL DIUJI!");
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve())),
    );
  }
};

void jalankan();
