export interface DataKesiapan {
  status: "siap" | "belum_siap";
  lingkungan: string;
  versi: string;
  uptimeDetik: number;
  database: "terhubung" | "terputus";
}

export interface OpsiKesiapan {
  lingkungan: string;
  versi: string;
  mulaiPadaMs: number;
  sekarangMs?: number;
  cekDatabase: () => Promise<void>;
}

export const susunKesiapan = async (opsi: OpsiKesiapan): Promise<DataKesiapan> => {
  const sekarangMs = opsi.sekarangMs ?? Date.now();
  const uptimeDetik = Math.max(0, Math.floor((sekarangMs - opsi.mulaiPadaMs) / 1000));

  try {
    await opsi.cekDatabase();
    return {
      status: "siap",
      lingkungan: opsi.lingkungan,
      versi: opsi.versi,
      uptimeDetik,
      database: "terhubung",
    };
  } catch {
    return {
      status: "belum_siap",
      lingkungan: opsi.lingkungan,
      versi: opsi.versi,
      uptimeDetik,
      database: "terputus",
    };
  }
};
