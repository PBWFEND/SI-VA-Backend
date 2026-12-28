/**
 * ============================================================
 * Pertemuan 2 — Service Menu E-Warung Kampus (Node.js Murni)
 * ============================================================
 * Nama  : Eka Barreeq Ibrahim
 * NIM   : 240160221010
 * Kelas : SI-VA
 *
 * 5 fungsi async CRUD dengan simulasi delay database 100–250 ms.
 * Mengembalikan null bila data dengan ID terkait tidak ditemukan.
 */

const tunda = (ms = 150) =>
  new Promise((resolve) => setTimeout(resolve, ms));

// Database sementara di memori (in-memory)
let menu = [
  { id: 1, nama: "Nasi Goreng Kampus", kategori: "makanan", harga: 15000, stok: 20 },
  { id: 2, nama: "Mie Ayam Bakso", kategori: "makanan", harga: 12000, stok: 10 },
  { id: 3, nama: "Es Teh Manis", kategori: "minuman", harga: 5000, stok: 0 },
];
let nextId = 4;

async function findAll() {
  await tunda(150);
  return [...menu];
}

async function findById(id) {
  await tunda(120);
  return menu.find((item) => item.id === Number(id)) ?? null;
}

async function create({ nama, kategori = "makanan", harga, stok = 0 }) {
  await tunda(180);
  if (!nama || harga === undefined) {
    throw new Error("Field 'nama' dan 'harga' wajib diisi");
  }
  const baru = { id: nextId++, nama, kategori, harga, stok };
  menu.push(baru);
  return baru;
}

async function update(id, data = {}) {
  await tunda(200);
  const found = menu.find((item) => item.id === Number(id));
  if (!found) return null;
  Object.assign(found, data);
  return found;
}

async function remove(id) {
  await tunda(150);
  const index = menu.findIndex((item) => item.id === Number(id));
  if (index === -1) return null;
  const [terhapus] = menu.splice(index, 1);
  return terhapus;
}

module.exports = {
  findAll,
  findById,
  create,
  update,
  delete: remove,
};