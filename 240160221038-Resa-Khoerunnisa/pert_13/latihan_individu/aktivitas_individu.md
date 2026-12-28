# LATIHAN INDIVIDU PERTEMUAN 13
## Pengujian REST API – Baloh Kopi Adhikari

**Nama:** Resa Khoerunnisa  
**NIM:** 240160221038  
**Program Studi:** Sistem Informasi  
**Fakultas:** Teknologi Informasi  
**Universitas:** Universitas Sebelas April

## 1. Tujuan Latihan

Latihan individu ini bertujuan untuk memahami penerapan pengujian REST API menggunakan Node.js, TypeScript, dan Node.js Test Runner. Pengujian dilakukan untuk memastikan setiap fitur berjalan sesuai kebutuhan serta menghasilkan respons yang benar.

## 2. Hasil Pengerjaan Latihan

### 2.1 Menambahkan Endpoint DELETE

Menambahkan endpoint untuk menghapus data menu berdasarkan ID. Pengujian dilakukan untuk memastikan penghapusan berhasil dengan status HTTP 204 dan data yang tidak ditemukan menghasilkan status 404.

**Hasil:** Berhasil.

### 2.2 Pengujian Filter Case-Insensitive

Menambahkan pengujian filter nama menu untuk memastikan pencarian tidak membedakan huruf besar dan huruf kecil.

**Hasil:** Berhasil.

### 2.3 Mengubah Pesan conflictError

Mengubah pesan default pada fungsi `conflictError`. Pengujian dilakukan untuk memastikan test tetap berhasil karena pemeriksaan menggunakan kode error `CONFLICT`, bukan teks pesan.

**Hasil:** Berhasil.

### 2.4 Pengujian Judul 101 Karakter

Menambahkan pengujian untuk memastikan nama menu dengan panjang 101 karakter ditolak oleh sistem dan menghasilkan status HTTP 400.

**Hasil:** Berhasil.

### 2.5 Pengujian Aturan Stok

Mengubah sementara aturan validasi stok menjadi lebih dari nol (`> 0`). Perubahan tersebut menyebabkan pengujian stok nol gagal. Setelah aturan dikembalikan, seluruh pengujian kembali berhasil.

**Hasil:** Berhasil.

### 2.6 Pengujian Konsistensi

Menjalankan perintah `npm test` sebanyak dua kali berturut-turut untuk memastikan hasil pengujian konsisten dan tidak bergantung pada urutan atau kondisi pengujian sebelumnya.

**Hasil:** Berhasil.

## 3. Hasil Pengujian Akhir

Setelah seluruh latihan selesai, pengujian dijalankan kembali menggunakan perintah:

```bash
npm test
```

Ringkasan hasil pengujian terakhir:

| Keterangan | Hasil |
|---|---:|
| Total Test | 24 |
| Test Berhasil | 24 |
| Test Gagal | 0 |
| Test Dilewati | 0 |

Seluruh 24 test berhasil dijalankan tanpa kegagalan.

## 4. Kesimpulan

Berdasarkan latihan individu yang telah dilakukan, seluruh enam latihan berhasil diselesaikan. Pengujian membantu memastikan endpoint, validasi data, penanganan error, serta konsistensi REST API Baloh Kopi Adhikari berjalan sesuai dengan kebutuhan.