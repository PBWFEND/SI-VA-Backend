# Latihan Individu — Pertemuan 15

**Nama : Rissa Srihandita**
**NPM : 240160221041**

---

## Variabel Environment

| Variabel | Default | Keterangan |
| :--- | :--- | :--- |
| `NODE_ENV` | `development` | Lingkungan aplikasi (`development`, `test`, atau `production`). |
| `PORT` | `3015` | Port TCP server (bilangan bulat `1` sampai `65535`). |
| `APP_VERSION` | `1.0.0` | Versi aplikasi. |
| `APP_NAME` | `API Perpustakaan` | Nama aplikasi. |
| `LOG_LEVEL` | `info` | Tingkat log (`debug`, `info`, `warn`, atau `error`). |
| `DATABASE_URL` | `file:./data/dev.db` | Alamat database. **Wajib diisi** ketika `NODE_ENV=production`. |
| `CORS_ORIGIN` | `*` | Daftar origin yang diizinkan untuk akses lintas domain (CORS). |

---

## Hasil Latihan Individu

### 1. Perbandingan `npm run preflight` tanpa `NODE_ENV` vs `NODE_ENV=production`

Perintah yang dijalankan di PowerShell:
```powershell
npm run preflight; echo "Exit code: $LASTEXITCODE"
$env:NODE_ENV="production"; npm run preflight; echo "Exit code: $LASTEXITCODE"
```

| Kondisi | `lingkungan` | `databaseUrl` | `buildSiap` | `masalah` | Pesan Akhir | Exit Code |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| **Tanpa `NODE_ENV`** | `development` | `file:./data/dev.db` | `true` | `[]` | `preflight lulus: konfigurasi dan hasil build siap` | `0` |
| **`NODE_ENV=production`** | `(tidak valid)` | `-` | `false` | `["DATABASE_URL wajib diisi ketika NODE_ENV=production"]` | `preflight gagal: 1 masalah ditemukan` | `1` |
---

![1](./screenshot/1.png)

**Kesimpulan:** Tanpa `NODE_ENV`, aplikasi otomatis memakai nilai default `development` sehingga validasi lolos dengan exit code `0`. Saat `NODE_ENV=production` tanpa `DATABASE_URL`, validasi menolak konfigurasi tersebut dan berhenti dengan exit code `1` agar deployment tidak berjalan tanpa variabel wajib.

---

### 2. Menghapus `dist/` dan Menjalankan `NODE_ENV=production npm run preflight`

Perintah yang dijalankan:
```powershell
Remove-Item -Recurse -Force dist
$env:NODE_ENV="production"; npm run preflight
```

![2](./screenshot/2.png)

---

**Penjelasan mengapa gagal:**
Proses `preflight` gagal karena dua kondisi yang tidak terpenuhi untuk mode `production`:
1. Variabel wajib `DATABASE_URL` belum diisi ketika `NODE_ENV=production`.
2. Folder hasil kompilasi `dist/` telah dihapus sehingga `buildSiap` bernilai `false` dan server (`node dist/server.js`) tidak bisa dijalankan sebelum `npm run build` dieksekusi kembali.

---

### 3. Mengubah `PORT` menjadi `70000`

Perintah yang dijalankan:
```powershell
$env:PORT="70000"; npm run preflight
Remove-Item Env:PORT
```

![3](./screenshot/3.png)

---

**Penjelasan:** Rentang port TCP yang valid adalah `1` hingga `65535`. Nilai `70000` berada di luar rentang tersebut sehingga ditolak oleh fungsi `bacaPort` agar server tidak gagal atau berjalan pada port yang salah. Setelah pengujian selesai, variabel `PORT` dikembalikan ke nilai semula.

---

### 4. Mengirim Sinyal Penutupan ke `node dist/server.js`

Pengujian dilakukan menggunakan dua terminal:
1. Terminal 1 menjalankan server (`node dist/server.js`).
2. Terminal 2 mengirim request `GET http://localhost:3015/health` dan menerima respons `200 OK` (`status: "up"`).
3. Server dihentikan dari Terminal 1. *(Catatan: pada lingkungan Windows PowerShell, `Ctrl + C` mengirimkan sinyal `SIGINT`, sedangkan pada Linux/Docker sinyal yang dikirim adalah `SIGTERM` dengan mekanisme penanganan yang sama).*

- **Server Berjalan:**
  ![4](./screenshot/4-1.png)
- **Request `/health`:**
  ![4](./screenshot/4-2.png)
- **Log Penutupan (Graceful Shutdown):**
  ![4](./screenshot/4-3.png)

---

**Kesimpulan:** Server melakukan *graceful shutdown* dengan mencatat sinyal yang diterima terlebih dahulu lalu menutup proses secara bersih tanpa error atau *crash*.

---

### 5. Penambahan Variabel Baru `CORS_ORIGIN`

Variabel `CORS_ORIGIN` telah ditambahkan pada:
- `src/config/env.ts` (pada tipe `Konfigurasi` dan fungsi `bacaKonfigurasi` dengan nilai default `"*"`).
- `.env.example` (beserta keterangan penggunaannya).
- `tests/unit/kesiapan.test.ts` (menyesuaikan objek konfigurasi tiruan pada pengujian unit).
- `README.md` (pada tabel **Variabel Environment** di atas).

---

### 6. Analisis `docker build`, `npm prune --omit=dev`, dan Risiko `BATAS_TUTUP_MS=1`

> **Catatan lingkungan:** Perintah `docker build` tidak dapat dijalankan secara langsung pada mesin lokal karena Docker Desktop belum terpasang (`docker: The term 'docker' is not recognized`).

- **Efek `npm prune --omit=dev` pada ukuran image Docker:**
  Sebelum `npm prune --omit=dev`, direktori `node_modules` menyimpan seluruh `devDependencies` (seperti `typescript`, `@types/node`, dan `@types/express`) yang hanya dibutuhkan saat proses *build* dan *typecheck*. Setelah `npm prune --omit=dev` dijalankan pada tahap akhir image, seluruh paket pengembangan tersebut dihapus sehingga hanya menyisakan dependensi produksi (`express`). Hal ini membuat ukuran image Docker jauh lebih kecil, lebih cepat di-*pull* saat deployment, serta memperkecil *attack surface* di lingkungan produksi.

- **Risiko mengubah `BATAS_TUTUP_MS` menjadi `1`:**
  Jika batas waktu tunggu penutupan server diatur hanya **1 ms**, maka saat server menerima sinyal `SIGTERM`/`SIGINT`, hampir semua request yang sedang diproses (terutama request lambat seperti query database, unggah berkas, atau panggilan API eksternal) tidak akan sempat selesai dalam 1 ms. Akibatnya:
  1. Koneksi client langsung diputus paksa di tengah jalan (*dropped connection* / error jaringan).
  2. Operasi tulis ke database atau transaksi berisiko terpotong dan menjadi tidak konsisten.
  3. Tujuan *graceful shutdown* menjadi tidak tercapai.