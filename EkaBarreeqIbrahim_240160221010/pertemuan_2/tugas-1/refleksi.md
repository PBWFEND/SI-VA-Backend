# Refleksi Pertemuan 2 — JavaScript Modern untuk Backend

| Identitas | Keterangan |
|:----------|:-----------|
| **Nama** | Eka Barreeq Ibrahim |
| **NIM** | 240160221010 |
| **Kelas** | SI-VA |
| **Mata Kuliah** | USA-WP2360225 — Pemrograman Web Backend |

> *Catatan transparansi AI:* Penyusunan struktur awal `service.js`, `refactor.js`, `demo.js`, dan draf refleksi dibantu AI asisten untuk dipelajari, dijalankan, dan diverifikasi ulang oleh mahasiswa.

---

## Tiga Fitur Pertemuan 2 yang Paling Mengubah Cara Menulis Kode

1. **`async/await` dengan `try/catch`**  
   Dibandingkan callback bersarang (*callback hell*), `async/await` membuat alur operasi yang membutuhkan waktu (seperti simulasi kueri database 120–200 ms) terbaca lurus dari atas ke bawah seperti kode biasa, sementara error tetap aman tertangkap di satu blok `try/catch`.

2. **Destructuring & Default Value**  
   Pada `service.js` dan `refactor.js`, mengambil field langsung di parameter fungsi seperti `create({ nama, kategori = "makanan", harga, stok = 0 })` membuat kode jauh lebih ringkas, jelas field apa saja yang dibutuhkan, dan aman dari nilai `undefined`.

3. **Array Methods (`map`, `filter`, `reduce`) & `Promise.all()`**  
   Mengganti perulangan `for` manual menjadi `filter` dan `reduce` mengurangi bug variabel sementara dan langsung memperlihatkan niat pengolahan data. Sementara `Promise.all()` mempermudah menjalankan beberapa kueri independen secara paralel sehingga total waktu tunggu mengikuti kueri yang paling lama saja, bukan jumlah seluruhnya.

---

## Satu Hal yang Masih Perlu Dipelajari Lebih Dalam

Saya masih perlu membiasakan diri membedakan kapan dua operasi *asynchronous* **boleh** dijalankan paralel dengan `Promise.all()` dan kapan **wajib** berurutan (karena operasi kedua bergantung pada hasil operasi pertama), serta cara menangani kasus ketika salah satu Promise gagal di tengah `Promise.all()` tanpa membatalkan hasil yang sudah sukses.