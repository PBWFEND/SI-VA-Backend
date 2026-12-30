export type ReadinessCheck = () => Promise<boolean>;

export const cekKesiapan = async (checkDb: ReadinessCheck) => {
  try {
    const ok = await checkDb();
    return ok
      ? { ready: true as const, status: 200, message: "Aplikasi siap menerima trafik" }
      : { ready: false as const, status: 503, message: "Database belum siap" };
  } catch {
    return { ready: false as const, status: 503, message: "Pemeriksaan kesiapan database gagal" };
  }
};
