# Aktivitas Kelompok – Pertemuan 13

**Anggota Kelompok 3:**
1. Nur Octaviani T.W
2. Muhammad Khotim
3. Winda Nurhidayah 
 
## Deskripsi

Aktivitas kelompok ini membahas penyusunan peta kasus pengujian (test case map) untuk REST API Perpustakaan. Pengujian disusun berdasarkan setiap endpoint untuk mengetahui apakah sistem dapat memberikan respons yang sesuai terhadap berbagai kondisi permintaan.

## Endpoint yang Diuji

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/buku` | Menampilkan daftar buku |
| GET | `/api/buku/:id` | Menampilkan detail buku |
| POST | `/api/buku` | Menambahkan buku |

## Rencana Kasus Pengujian

Setiap endpoint memiliki beberapa skenario pengujian:

1. Satu kasus positif untuk permintaan yang berhasil.
2. Dua kasus negatif untuk kondisi kesalahan dari permintaan pengguna.
3. Satu kondisi server atau database sebagai bagian dari identifikasi kemungkinan kegagalan sistem.

## Aspek yang Diperiksa

- HTTP status untuk mengetahui hasil permintaan.
- Error code untuk mengidentifikasi jenis kesalahan.
- Details untuk memberikan informasi tambahan terkait kesalahan.
- Request ID untuk membantu pelacakan permintaan.

## Tujuan

Penyusunan peta kasus pengujian bertujuan agar pengujian REST API lebih terarah dan setiap kemungkinan kondisi pada endpoint dapat diidentifikasi.