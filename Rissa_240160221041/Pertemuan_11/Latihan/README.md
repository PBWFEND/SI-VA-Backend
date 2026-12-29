# Latihan Individu Pertemuan 11 

**Nama : Rissa Srihandita**
**NPM : 240160221041**

---

## 1. Pembatasan Laju (*Rate Limiting*) Ketat pada `POST /api/buku`

### Implementasi Kode
Untuk mencegah serangan *spam* atau banjir pembuatan data pada endpoint `POST /api/buku`, ditambahkan middleware `pembatasiBuatBuku` yang lebih ketat (maksimal **3 request per 15 detik** per IP) dibandingkan pembatas global (20 request per 15 detik).

* **`src/middleware/security.middleware.ts`**
  ```ts
  export const pembatasiBuatBuku = rateLimit({
    windowMs: bacaAngka("RATE_LIMIT_WINDOW_MS", 15_000),
    limit: 3, // Maksimal 3 request POST /api/buku per 15 detik
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { success: false, message: "Terlalu banyak penambahan buku, coba lagi nanti" },
  });
  ```

* **`src/routes/buku.routes.ts`**
  ```ts
  bukuRoutes.get("/", validasiQueryBuku, handlerDaftarBuku);
  bukuRoutes.post("/", pembatasiBuatBuku, handlerBuatBuku);
  ```

### Perintah Pengujian (`curl.exe` di PowerShell)
Mengirimkan 4 permintaan `POST /api/buku` secara berturut-turut dalam rentang waktu kurang dari 15 detik:
```powershell
1..4 | ForEach-Object {
  curl.exe --% -i -X POST http://localhost:3000/api/buku -H "Content-Type: application/json" -d "{\"judul\":\"Buku Uji Keamanan\",\"penulis\":\"Penulis Uji\",\"stok\":5}"
}
```
![Uji Rate Limit](screenshot/ujirate1.png)
![Uji Rate Limit](screenshot/ujirate2.png)
![Uji Rate Limit](screenshot/ujirate3.png)

---

## 2. Validasi Panjang Minimal `judul` & Pengujian Kasus Terlalu Pendek

### Implementasi Kode
Menambahkan aturan panjang minimal **3 karakter** untuk field `judul` pada fungsi `bacaBuku` di `src/controller/buku.controller.ts` setelah proses `.trim()`:

```ts
if (!judul) {
  errors.push("judul wajib diisi");
} else if (judul.length < 3) {
  errors.push("judul minimal 3 karakter");
} else if (judul.length > 100) {
  errors.push("judul maksimal 100 karakter");
}
```

### Perintah Pengujian (`curl.exe` di PowerShell)
Mengirimkan payload dengan `judul` hanya 2 karakter (`"AB"`):
```powershell
curl.exe --% -i -X POST http://localhost:3000/api/buku -H "Content-Type: application/json" -d "{\"judul\":\"AB\",\"penulis\":\"Rissa\",\"stok\":1}"
```
![Uji Validasi](screenshot/ujivalidasi.png)

---

## 3. Pengujian `Origin` Tidak Terdaftar vs Terdaftar (CORS)

Konfigurasi `.env` mengizinkan origin terbatas:
```env
CORS_ORIGIN="http://localhost:5173,http://localhost:3000"
```

### A. Pengujian dengan `Origin` Tidak Terdaftar (`http://evil-site.com`)
```powershell
curl.exe --% -i -X GET http://localhost:3000/api/buku -H "Origin: http://evil-site.com"
```
![Uji Origin](screenshot/ujiorigin1.png)

### B. Pengujian dengan `Origin` Terdaftar (`http://localhost:5173`)
```powershell
curl.exe --% -i -X GET http://localhost:3000/api/buku -H "Origin: http://localhost:5173"
```
![Uji Origin](screenshot/ujiorigin4.png)

---

## 4. Mengapa `helmet` Tidak Dapat Mencegah SQL Injection?

1. **Perbedaan Lapisan Pertahanan (*Security Layer*):** Middleware `helmet()` bekerja pada lapisan **HTTP Response Headers** dengan menyuntikkan header seperti `Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, dan `Strict-Transport-Security`. Tujuannya adalah melindungi **sisi klien (browser)** dari serangan seperti XSS (*Cross-Site Scripting*), *clickjacking*, dan *MIME-sniffing*.
2. **Tidak Memeriksa Isi Query maupun Payload:** `helmet` tidak mem-parsing, memfilter, maupun mensanitasi input yang masuk melalui `req.body`, `req.query`, atau `req.params`, serta tidak berinteraksi dengan driver database maupun pernyataan SQL.
3. **Mitigasi yang Tepat untuk SQL Injection:** SQL injection hanya dapat dicegah pada lapisan akses data menggunakan **Parameterized Queries / Prepared Statements** (yang secara otomatis diterapkan oleh Prisma ORM pada `prisma.buku.findMany` dan `prisma.buku.create`), dikombinasikan dengan validasi tipe dan rentang input yang ketat sebelum data diproses.

---

## 5. Skenario yang Tidak Dapat Diselesaikan oleh Filter Input & Mitigasinya

### Skenario: *Broken Access Control* / IDOR (*Insecure Direct Object Reference*)
Seorang pengguna dengan role `anggota` yang telah berhasil login mengirimkan permintaan untuk menghapus atau mengubah data buku (misalnya `DELETE /api/buku/1` atau `PUT /api/buku/1`) dengan format payload yang sepenuhnya valid secara sintaksis (`id` adalah bilangan bulat positif valid, `judul` dan `stok` lolos seluruh aturan validasi panjang dan tipe data).

Meskipun **seluruh filter input menyatakan data tersebut aman dan valid**, secara aturan bisnis pengguna ber-role `anggota` tidak memiliki wewenang untuk memodifikasi atau menghapus katalog buku perpustakaan. Filter input hanya memverifikasi *bentuk* data, bukan *siapa* yang berhak menjalankan aksi terhadap data tersebut.

### Mitigasi yang Tepat
1. **Autentikasi & Otorisasi Berbasis Peran (RBAC) dan Kepemilikan (*Ownership Check*):**
   * Memasang middleware autentikasi (`wajibLogin`) untuk memverifikasi identitas pengirim token.
   * Memasang middleware otorisasi (`periksaRole("pustakawan")`) pada seluruh endpoint mutasi data (`POST`, `PUT`, `DELETE`), serta memvalidasi hak akses kepemilikan data pada lapisan *service* sebelum mengeksekusi operasi ke database.
2. **Pembatasan Laju (*Rate Limiting*) & *Audit Logging*:**
   * Menerapkan pembatasan jumlah permintaan (`express-rate-limit`) dan mencatat `X-Request-Id` beserta identitas pengguna pada log server untuk mendeteksi dan menindak percobaan penyalahgunaan hak akses secara berulang.