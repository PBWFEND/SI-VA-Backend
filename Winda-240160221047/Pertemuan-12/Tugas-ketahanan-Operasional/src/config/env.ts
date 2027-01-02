import "dotenv/config";

export type Lingkungan = "development" | "test" | "production";
export type TingkatLog = "debug" | "info" | "warn" | "error";

export type Konfigurasi = {
  nodeEnv: Lingkungan;
  port: number;
  databaseUrl: string;
  logLevel: TingkatLog;
  corsOrigin: string[];
};

const bacaTeks = (nama: string, nilaiDefault: string): string => {
  const nilai = process.env[nama]?.trim();
  return nilai || nilaiDefault;
};

const bacaAngka = (nama: string, nilaiDefault: number): number => {
  const nilai = process.env[nama];

  if (nilai === undefined || nilai.trim() === "") {
    return nilaiDefault;
  }

  const angka = Number(nilai);

  if (!Number.isInteger(angka) || angka <= 0) {
    throw new Error(`Environment ${nama} harus berupa bilangan bulat positif`);
  }

  return angka;
};

const bacaLingkungan = (): Lingkungan => {
  const nilai = process.env.NODE_ENV;

  if (nilai === "production" || nilai === "test") return nilai;
  return "development";
};

const bacaTingkatLog = (): TingkatLog => {
  const nilai = process.env.LOG_LEVEL;

  if (nilai === "debug" || nilai === "warn" || nilai === "error") {
    return nilai;
  }

  return "info";
};

const bacaDaftarOrigin = (): string[] => {
  return bacaTeks(
    "CORS_ORIGIN",
    "http://localhost:5173"
  )
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
};

const muatKonfigurasi = (): Konfigurasi => ({
  nodeEnv: bacaLingkungan(),
  port: bacaAngka("PORT", 3012),
  databaseUrl: bacaTeks("DATABASE_URL", "file:./prisma/dev.db"),
  logLevel: bacaTingkatLog(),
  corsOrigin: bacaDaftarOrigin(),
});

export const konfigurasi = Object.freeze(muatKonfigurasi());
