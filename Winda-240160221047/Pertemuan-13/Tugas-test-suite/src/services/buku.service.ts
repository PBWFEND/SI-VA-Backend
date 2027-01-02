export interface Buku {
  id: number;
  judul: string;
  penulis: string;
  tahun: number;
  stok: number;
}

let daftarBuku: Buku[] = [
  {
    id: 1,
    judul: "Laskar Pelangi",
    penulis: "Andrea Hirata",
    tahun: 2005,
    stok: 10
  },
  {
    id: 2,
    judul: "Bumi",
    penulis: "Tere Liye",
    tahun: 2014,
    stok: 8
  }
];

export function getAllBuku() {
  return daftarBuku;
}

export function getBukuById(id: number) {
  return daftarBuku.find((buku) => buku.id === id);
}

export function tambahBuku(data: Omit<Buku, "id">) {
  const bukuBaru: Buku = {
    id: daftarBuku.length > 0
      ? Math.max(...daftarBuku.map((buku) => buku.id)) + 1
      : 1,
    ...data
  };

  daftarBuku.push(bukuBaru);
  return bukuBaru;
}
