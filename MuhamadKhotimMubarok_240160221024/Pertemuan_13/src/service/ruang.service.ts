/**
 * RuangLab Kampus — Pemrograman Web Backend (USA-WP2360225)
 * Nama  : Muhamad Khotim Mubarok
 * NIM   : 240160221024
 * Kelas : SI-VA
 */

import type { InputRuang } from "../validation/ruang.validation.ts";

export type Ruang = InputRuang & { id: number; tersedia: boolean };

let seq = 1;
const store = new Map<number, Ruang>();

export const kosongkanToko = () => {
  store.clear();
  seq = 1;
};

export const ambilSemua = () => Array.from(store.values());
export const ambilById = (id: number) => store.get(id) ?? null;
export const buat = (input: InputRuang): Ruang => {
  const duplikat = Array.from(store.values()).some((r) => r.kode.toLowerCase() === input.kode.toLowerCase());
  if (duplikat) throw new Error("CONFLICT");
  const baru: Ruang = { id: seq++, ...input, tersedia: true };
  store.set(baru.id, baru);
  return baru;
};
export const hapus = (id: number) => store.delete(id);
