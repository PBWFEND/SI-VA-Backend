
import type { DokumenOpenAPI } from "./src/docs/openapi.ts";
import { validasiSkema } from "./src/docs/skema.ts";

const BASE_URL = "http://localhost:3014";

async function ambilJSON(url: string): Promise<{
  status: number;
  data: unknown;
}> {
  const response = await fetch(url);

  return {
    status: response.status,
    data: await response.json(),
  };
}

function periksaResponse(
  namaRequest: string,
  statusAktual: number,
  statusHarapan: number,
  dokumen: DokumenOpenAPI,
  namaSkema: string,
  data: unknown
): boolean {
  console.log(`\nMemeriksa ${namaRequest}...`);

  if (statusAktual !== statusHarapan) {
    console.error(
      `Gagal: status ${statusAktual}, seharusnya ${statusHarapan}`
    );
    return false;
  }

  const hasil = validasiSkema(dokumen, namaSkema, data);

  if (!hasil.valid) {
    console.error(`Gagal: ${hasil.pesan}`);
    return false;
  }

  console.log("Status HTTP sesuai.");
  console.log(hasil.pesan);

  return true;
}

async function jalankanClient(): Promise<void> {
  try {
    console.log("Membaca dokumen OpenAPI...");

    const dokumentasiResponse = await fetch(
      `${BASE_URL}/openapi.json`
    );

    if (!dokumentasiResponse.ok) {
      throw new Error(
        `Dokumen OpenAPI gagal dibaca: ${dokumentasiResponse.status}`
      );
    }

    const dokumen =
      await dokumentasiResponse.json() as DokumenOpenAPI;

    console.log("Dokumen OpenAPI berhasil dibaca.");

    // Request pertama: memeriksa kondisi server.
    const hasilHealth = await ambilJSON(
      `${BASE_URL}/health`
    );

    const healthValid = periksaResponse(
      "GET /health",
      hasilHealth.status,
      200,
      dokumen,
      "ResponsSehat",
      hasilHealth.data
    );

    if (healthValid) {
      console.log("Data health:", hasilHealth.data);
    }

    // Request kedua: mengambil daftar buku.
    const hasilBuku = await ambilJSON(
      `${BASE_URL}/api/buku`
    );

    const bukuValid = periksaResponse(
      "GET /api/buku",
      hasilBuku.status,
      200,
      dokumen,
      "ResponsDaftarBuku",
      hasilBuku.data
    );

    if (bukuValid) {
      console.log("Data daftar buku:", hasilBuku.data);
    }

    if (healthValid && bukuValid) {
      console.log("\nSemua pemeriksaan client berhasil.");
    } else {
      console.log("\nAda response yang belum sesuai kontrak API.");
      process.exitCode = 1;
    }
  } catch (error) {
    console.error(
      "Client gagal dijalankan:",
      error instanceof Error ? error.message : error
    );
    process.exitCode = 1;
  }
}

jalankanClient();
