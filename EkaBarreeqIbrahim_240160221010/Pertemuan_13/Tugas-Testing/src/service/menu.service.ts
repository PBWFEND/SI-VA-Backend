import { conflictError, notFoundError } from "../errors/app-error.ts";
import type { DataMenu, FilterMenu } from "../validation/menu.validation.ts";

export type MenuTersimpan = DataMenu & { id: number };

const toko = new Map<number, MenuTersimpan>();
let idBerikutnya = 1;

export const kosongkanToko = (): void => {
  toko.clear();
  idBerikutnya = 1;
};

export const daftarMenu = (filter: FilterMenu): MenuTersimpan[] => {
  const kataKunci = filter.nama?.toLowerCase();
  return [...toko.values()].filter((item) => {
    if (kataKunci && !item.nama.toLowerCase().includes(kataKunci)) return false;
    if (filter.minStok !== undefined && item.stok < filter.minStok) return false;
    return true;
  });
};

export const ambilMenu = (id: number): MenuTersimpan => {
  const menu = toko.get(id);
  if (!menu) throw notFoundError(`Menu dengan id ${id} tidak ditemukan`);
  return menu;
};

export const tambahMenu = (data: DataMenu): MenuTersimpan => {
  const duplikat = [...toko.values()].some(
    (item) => item.nama.toLowerCase() === data.nama.toLowerCase() && item.kategori.toLowerCase() === data.kategori.toLowerCase(),
  );
  if (duplikat) throw conflictError("Menu dengan nama dan kategori tersebut sudah ada");
  const baru: MenuTersimpan = { id: idBerikutnya++, ...data };
  toko.set(baru.id, baru);
  return baru;
};

export const hapusMenu = (id: number): void => {
  if (!toko.delete(id)) throw notFoundError(`Menu dengan id ${id} tidak ditemukan`);
};
