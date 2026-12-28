
const BASE_URL = "http://localhost:3008";

type Menu = {
  id: number;
  nama: string;
  kategori: string;
  harga: number;
  stok: number;
  tersedia: boolean;
};

type MenuResponse = {
  success: boolean;
  message: string;
  data: Menu[];
};

const periksaMenu = (data: unknown): data is MenuResponse => {
  if (
    typeof data !== "object" ||
    data === null ||
    !("success" in data) ||
    !("message" in data) ||
    !("data" in data)
  ) {
    return false;
  }

  const response = data as Record<string, unknown>;

  if (
    response.success !== true ||
    typeof response.message !== "string" ||
    !Array.isArray(response.data)
  ) {
    return false;
  }

  return response.data.every((item: unknown) => {
    if (typeof item !== "object" || item === null) {
      return false;
    }

    const menu = item as Record<string, unknown>;

    return (
      typeof menu.id === "number" &&
      typeof menu.nama === "string" &&
      typeof menu.kategori === "string" &&
      typeof menu.harga === "number" &&
      typeof menu.stok === "number" &&
      typeof menu.tersedia === "boolean"
    );
  });
};

const jalankanClient = async () => {
  console.log("=== API CLIENT BALOH KOPI ADHIKARI ===");

  // Membaca kontrak OpenAPI
  const kontrakResponse = await fetch(`${BASE_URL}/openapi.json`);

  if (!kontrakResponse.ok) {
    throw new Error("Gagal mengambil kontrak OpenAPI");
  }

  const kontrak = await kontrakResponse.json();

  console.log("Kontrak OpenAPI berhasil dibaca.");

  const endpointMenu = kontrak.paths?.["/menu"]?.get;

  if (!endpointMenu) {
    throw new Error("Endpoint GET /menu tidak ditemukan");
  }

  if (endpointMenu.responses?.["200"] === undefined) {
    throw new Error("Status 200 belum didokumentasikan");
  }

  // Request pertama
  const requestPertama = await fetch(`${BASE_URL}/menu`);
  const dataPertama: unknown = await requestPertama.json();

  console.log("\nRequest 1: GET /menu");
  console.log("Status:", requestPertama.status);

  if (requestPertama.status !== 200 || !periksaMenu(dataPertama)) {
    throw new Error("Response pertama tidak sesuai kontrak");
  }

  console.log("Status dan schema response valid.");
  console.log("Jumlah menu:", dataPertama.data.length);

  // Request kedua
  const requestKedua = await fetch(`${BASE_URL}/menu?nama=kopi`);
  const dataKedua: unknown = await requestKedua.json();

  console.log("\nRequest 2: GET /menu?nama=kopi");
  console.log("Status:", requestKedua.status);

  if (requestKedua.status !== 200 || !periksaMenu(dataKedua)) {
    throw new Error("Response kedua tidak sesuai kontrak");
  }

  console.log("Status dan schema response valid.");
  console.log("Jumlah menu ditemukan:", dataKedua.data.length);

  console.log("\nSemua pemeriksaan API Client berhasil.");
};

jalankanClient().catch((error: unknown) => {
  console.error("API Client gagal:", error);
  throw error;
});
