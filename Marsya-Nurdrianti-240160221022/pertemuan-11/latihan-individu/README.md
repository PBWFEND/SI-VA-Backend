# LATIHAN INDIVIDU — PERTEMUAN 11
## KEAMANAN BACKEND DAN API
### STUDI KASUS: SISTEM INFORMASI ABSENSI MAHASISWA

---

### IDENTITAS MAHASISWA

- **Nama:** Marsya Nurdrianti
- **NIM:** 240160221022
- **Kelas:** SI-VA
- **Mata Kuliah:** Pemrograman Backend Web Framework
- **Studi Kasus:** Sistem Informasi Absensi Mahasiswa
- **Lokasi Direktori:** `Marsya-Nurdrianti-240160221022/pertemuan-11/Latihan-Individu/`

---

## JAWABAN PERTANYAAN EVALUASI & TUGAS PRAKTIKUM

### 1. Penerapan Batas Laju (*Rate Limiting*) yang Lebih Ketat pada `POST /api/absensi`

Endpoint pencatatan absensi merupakan operasi yang menambahkan data kehadiran. Jika tidak dibatasi, pengguna atau bot dapat mengirim request secara berulang sehingga membebani server dan menyebabkan data absensi menumpuk. Pada file `latihan-11.ts`, endpoint `POST /api/absensi` diberi batas maksimal **3 request dalam 10 detik untuk setiap alamat IP**.

Jika request keempat dikirim dalam jendela waktu yang sama, server menolak request dengan HTTP `429 Too Many Requests`. Response berisi pesan bahwa permintaan terlalu banyak dan `retryAfterSeconds: 10`. Pengujian otomatis mengirim empat request berurutan untuk membuktikan tiga request pertama diterima dan request keempat ditolak.

### 2. Validasi Status Absensi dan Panjang Minimal Field Input

Validasi dilakukan di sisi backend sebelum data diproses. Ketentuannya:

1. Status hanya boleh `HADIR`, `IZIN`, `SAKIT`, atau `ALPA`.
2. NIM harus berupa 8–20 digit angka.
3. Nama mahasiswa minimal 2 karakter.
4. Nama mata kuliah minimal 3 karakter.

Contoh input status yang salah:

```json
{
  "nim": "240160221022",
  "nama": "Marsya Nurdrianti",
  "mataKuliah": "Pemrograman Backend",
  "status": "BOLOS"
}
```

Server mengembalikan HTTP `400 Bad Request` dengan pesan `Validasi data absensi gagal` dan keterangan bahwa status tidak valid. Input `mataKuliah: "PB"` juga ditolak karena kurang dari 3 karakter.

### 3. Pengujian Origin yang Tidak Terdaftar pada Konfigurasi CORS

CORS dikonfigurasi menggunakan daftar origin yang diperbolehkan, yaitu `http://localhost:3000` dan `http://localhost:5173`.

- **Origin terdaftar:** `http://localhost:3000`. Response menyertakan header `Access-Control-Allow-Origin: http://localhost:3000`.
- **Origin tidak terdaftar:** `http://attacker-evil-site.com`. Server tidak menyertakan header `Access-Control-Allow-Origin`.

Browser akan membatasi JavaScript dari origin asing untuk membaca response tersebut. Namun CORS bukan autentikasi atau firewall; request non-browser seperti curl tetap dapat mengirim request dan membaca response.

### 4. Mengapa `helmet` Tidak Dapat Mencegah SQL Injection?

`helmet` berfungsi memasang security header HTTP seperti `X-Content-Type-Options`, `X-Frame-Options`, dan `Content-Security-Policy`. Header tersebut membantu mengurangi risiko serangan yang berkaitan dengan cara browser memproses halaman, misalnya clickjacking dan MIME sniffing.

SQL Injection terjadi pada sisi backend ketika input pengguna mengubah struktur perintah SQL. Helmet tidak memeriksa query database dan tidak memisahkan input pengguna dari sintaks SQL. Karena itu, Helmet tidak dapat mencegah SQL Injection. Pencegahannya dilakukan dengan query terparameterisasi atau ORM seperti Prisma, validasi input, dan tidak menggabungkan input pengguna langsung ke teks SQL.

### 5. Skenario yang Tidak Dapat Diselesaikan oleh Filter Input dan Mitigasi yang Tepat

**Skenario: Titip absen atau manipulasi identitas mahasiswa.** Seorang mahasiswa yang sudah login mengirim NIM mahasiswa lain pada request pencatatan absensi. NIM tersebut tetap dapat lolos validasi karena formatnya benar dan terdiri dari angka.

Filter input hanya memeriksa bentuk dan tipe data. Filter tidak mengetahui apakah pengguna yang sedang login memang berhak mencatat absensi atas NIM tersebut.

**Mitigasi:**

1. Backend mengambil identitas mahasiswa dari token/session yang sudah diverifikasi, bukan mempercayai NIM dari body request.
2. Untuk role mahasiswa, backend menggunakan NIM yang berasal dari identitas terautentikasi.
3. Terapkan Role-Based Access Control (RBAC). Hanya admin atau dosen dengan hak yang sesuai yang boleh mencatat absensi mahasiswa lain.
4. Catat aktivitas perubahan absensi agar dapat ditelusuri.

---

## 6. TABEL HASIL PENGUJIAN OTOMATIS (`test-latihan-11.ts`)

| No. | Skenario Pengujian | Input Data | Target Status | Verifikasi |
|---:|---|---|---:|---|
| 1 | Status absensi tidak valid | `status: "BOLOS"` | 400 | Ditolak karena status tidak tersedia |
| 2 | Format NIM bukan angka | `nim: "240160221XYZ"` | 400 | Ditolak karena NIM harus angka 8–20 digit |
| 3 | Nama mata kuliah terlalu pendek | `mataKuliah: "PB"` | 400 | Ditolak karena minimal 3 karakter |
| 4 | Origin terdaftar | `http://localhost:3000` | 200 | Header `Access-Control-Allow-Origin` dikirim |
| 5 | Origin tidak terdaftar | `http://attacker-evil-site.com` | 200 | Header `Access-Control-Allow-Origin` tidak dikirim |
| 6 | Pemeriksaan security header Helmet | `GET /health` | 200 | Header `nosniff` dan `SAMEORIGIN` terpasang |
| 7 | Rate limit request pertama sampai ketiga | 3 request | 201 | Request diterima |
| 8 | Rate limit request keempat | Request ke-4 dalam 10 detik | 429 | Request ditolak dan waktu tunggu 10 detik |
| 9 | Uji payload mirip SQL Injection | `q: "' OR '1'='1"` | 200 | Diproses sebagai teks pencarian literal, bukan sintaks SQL |

**Catatan:** Tabel berisi target pengujian. Hasil aktual dinyatakan PASS setelah `test-latihan-11.ts` benar-benar dijalankan pada komputer.

## 7. Cara Menjalankan Pengujian

Project latihan ini memakai Express, Helmet, CORS, express-rate-limit, TypeScript, dan tsx. Jalankan dari folder Latihan-Individu yang memiliki `package.json` project utama:

```bash
npm install
npm install -D tsx
npx tsx test-latihan-11.ts
```

Untuk menjalankan server latihan secara terpisah:

**Windows PowerShell:**

```powershell
$env:RUN_SERVER="true"
npx tsx latihan-11.ts
```

Server berjalan pada `http://localhost:3011`.

Contoh request:

```bash
curl -i http://localhost:3011/health
curl -i -X POST http://localhost:3011/api/absensi -H "Content-Type: application/json" -d '{"nim":"240160221022","nama":"Marsya Nurdrianti","mataKuliah":"Pemrograman Backend","status":"HADIR"}'
```

## 8. Kesimpulan

Dari latihan ini dapat dipahami bahwa keamanan API tidak cukup hanya dengan memvalidasi input. Backend juga perlu membatasi jumlah request, mengatur origin yang diizinkan, memasang security header, menggunakan query terparameterisasi, serta memeriksa hak akses pengguna. Setiap pengujian perlu dilakukan untuk memastikan aturan keamanan benar-benar berjalan.

## 9. Penggunaan AI

AI digunakan untuk membantu menyusun contoh implementasi middleware keamanan, validasi data, dan skenario pengujian. Kode tetap perlu dipahami dan diverifikasi dengan menjalankan pengujian secara langsung.
