/**
 * SaranaKampus — Sistem Inventaris & Peminjaman Alat Kampus (USA-WP2360225)
 * Nama  : Imam Abdillah Aulia
 * NIM   : 240160221016
 * Kelas : SI-VA
 */

import type { InputAlat } from "../validation/alat.validation.ts";

export type Alat = InputAlat & { id: number; jumlahTersedia: number; kondisi: string };

let seq = 1;
const store = new Map<number, Alat>();

export const kosongkanToko = () => {
  store.clear();
  seq = 1;
};

export const ambilSemua = () => Array.from(store.values());
export const ambilById = (id: number) => store.get(id) ?? null;
export const buat = (input: InputAlat): Alat => {
  const duplikat = Array.from(store.values()).some((a) => a.kode.toLowerCase() === input.kode.toLowerCase());
  if (duplikat) throw new Error("CONFLICT");
  const baru: Alat = { id: seq++, ...input, jumlahTersedia: input.jumlahTotal, kondisi: "BAIK" };
  store.set(baru.id, baru);
  return baru;
};
export const hapus = (id: number) => store.delete(id);
