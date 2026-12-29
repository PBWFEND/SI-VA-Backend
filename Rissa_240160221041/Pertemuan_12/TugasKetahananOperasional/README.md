# Tugas Ketahanan Operasional — Sistem Informasi Perpustakaan Buku

**Nama : Rissa Srihandita**
**NPM : 240160221041**

---

## 1. Struktur Proyek
 Cara Menjalankan Proyek

```powershell
cd Pertemuan_12/TugasKetahananOperasional
npm install
npx prisma generate
npx prisma db push
npm run dev
```

## 2. Konfigurasi Environment Tervalidasi 

Variabel lingkungan yang wajib dikonfigurasi pada file `.env`:

```env
NODE_ENV=development
PORT=3012
DATABASE_URL="file:./prisma/dev.db"
LOG_LEVEL=info
CORS_ORIGIN="http://localhost:5173"
```

* Prinsip **fail-fast**: seluruh variabel dibaca dan divalidasi saat modul pertama kali dimuat menggunakan `Object.freeze(muatKonfigurasi())`.
* Jika ada nilai yang tidak valid (contoh: `PORT=abc`), server langsung melempar `Error` dan berhenti **sebelum membuka port**.


### B. Error Handler Terpusat & Pemetaan Error Database (`src/errors/error-handler.ts`)

Middleware 4 parameter dipasang **paling akhir** di `app.ts` dengan urutan pemetaan:

1. **`AppError`** $\rightarrow$ dipetakan sesuai `statusCode` dan `code`.
2. **Error *body parser* Express** (`400` JSON tidak valid, `413` payload melebihi batas `100kb`).
3. **`Prisma.PrismaClientKnownRequestError`**:
   * `P2002` (unique constraint violation) $\rightarrow$ `409 CONFLICT`
   * `P2025` (record not found) $\rightarrow$ `404 NOT_FOUND`
4. **Fallback `500 INTERNAL`** $\rightarrow$ mengirim pesan generik ke client tanpa membocorkan *stack trace* atau detail internal database, sementara detail lengkap dicatat di log server.

### C. Logger Terstruktur dengan Redaksi (`src/logger/logger.ts`)

* Menghasilkan log **JSON satu baris** dengan kolom `waktu`, `tingkat`, `pesan`, dan konteks tambahan.
* Mendukung penyaringan berdasarkan `LOG_LEVEL` (`debug`: 10, `info`: 20, `warn`: 30, `error`: 40).
* Fungsi rekursif `redaksi()` otomatis menyamarkan field sensitif (`password`, `katasandi`, `token`, `authorization`, `secret`, `cookie`) menjadi `"[REDACTED]"`.

### D. `X-Request-Id` dan Durasi Request (`src/middleware/request-context.middleware.ts`)

* **`beriRequestId`**: menyematkan UUID unik pada setiap request dan mengembalikannya pada header respons `X-Request-Id` serta body error `requestId`.
* **`catatAkses`**: mencatat `method`, `path`, `status`, dan `durasiMs` ketika respons selesai dikirim.

### E. Keamanan Middleware (`src/middleware/security.middleware.ts`)

* Memasang **`helmet`** untuk header keamanan HTTP (`X-Content-Type-Options`, `X-Frame-Options`, `Content-Security-Policy`, dll.).
* Memasang **`cors`** terbatas sesuai `CORS_ORIGIN` pada `.env`.
* Membatasi ukuran payload JSON maksimal `100kb` (`express.json({ limit: "100kb" })`).

### F. Penghentian Terkendali (*Graceful Shutdown*) (`server.ts`)

* Menangani sinyal **`SIGINT`** dan **`SIGTERM`**: berhenti menerima koneksi baru (`server.close()`), memutus koneksi database (`prisma.$disconnect()`), dan menyediakan timeout paksa `10_000` ms.
* **`unhandledRejection`**: dicatat menggunakan `logger.error` agar dapat ditindaklanjuti tanpa menjatuhkan seluruh proses.
* **`uncaughtException`**: dicatat, menutup koneksi database, lalu menghentikan proses dengan `process.exit(1)` agar state memori tidak korup.

## 3. Urutan Middleware di `app.ts`

```ts
app.use(beriRequestId);
app.use(catatAkses);
app.use(securityHeaders);
app.use(corsTerbatas);
app.use(express.json({ limit: "100kb" }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/buku", bukuRoutes);

app.use(tanganiTidakDitemukan); // 404 -> AppError
app.use(errorHandler);          // Paling akhir
```

## 4. Hasil Pengujian & Dokumentasi Screenshot

### Pengujian 1: Cek Server Hidup (`GET /health`)
* **Perintah:**
  ```powershell
  curl.exe -i http://localhost:3012/health
  ```
  ![Hasil Uji Health Check](./screenshot/serverhidup.png)
  
---

### Pengujian 2: Penanganan Error `NOT_FOUND` (`GET /api/buku/999`)
* **Perintah:**
  ```powershell
  curl.exe -i http://localhost:3012/api/buku/999
  ```
  ![Hasil Uji Error 404 NOT_FOUND](./screenshot/ujieror.png)

---

### Pengujian 3: Penghentian Terkendali (*Graceful Shutdown* — `SIGINT`)
* **Aksi:** Menekan **`Ctrl + C`** pada terminal server yang sedang berjalan.
* **Hasil Verifikasi:** Server mencatat log `"sinyal penghentian diterima"` (`SIGINT`), menutup koneksi database (`prisma.$disconnect()`), dan berhenti dengan bersih.

  ![Hasil Uji Graceful Shutdown](./screenshot/ujipenghentian.png)

---