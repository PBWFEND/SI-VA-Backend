# Latihan Individu Pertemuan 12 

**Nama : Rissa Srihandita**
**NPM : 240160221041**

---

## Cara Menjalankan Proyek
```powershell
npm install
npx prisma generate
npx prisma db push
npm run dev
```

## Ringkasan Lingkungan & Konfigurasi (`.env`)

File `.env` pada folder `Pertemuan_12/Latihan/` berisi 5 variabel konfigurasi terpusat yang divalidasi oleh `src/config/env.ts` dengan prinsip *fail-fast*:

```env
NODE_ENV=development
PORT=3012
DATABASE_URL="file:./prisma/dev.db"
LOG_LEVEL=info
CORS_ORIGIN="http://localhost:5173"
```

---

## Jawaban & Bukti Pengujian 

### 1. Endpoint `GET /api/buku/:id` dengan `AppError NOT_FOUND`

Endpoint sudah terpasang melalui alur berikut:
* **`src/routes/buku.routes.ts`** → `bukuRoutes.get("/:id", handlerDetailBuku)`
* **`src/controller/buku.controller.ts`** → `handlerDetailBuku` memvalidasi `id` lalu memanggil `ambilBuku()`
* **`src/service/buku.service.ts`** → melempar `notFoundError(...)` jika `prisma.buku.findUnique` mengembalikan `null`

**Perintah Pengujian:**
```powershell
curl.exe -i http://localhost:3012/api/buku/999
```
![Hasil](screenshot/ujierror.png)

---

* **Log Server
![Hasil](screenshot/3.3.png)

---

### 2. Penambahan Kode Error Baru (`FORBIDDEN`) & Pemetaan Error Handler

Pada **`src/errors/app-error.ts`**, ditambahkan kode error `"FORBIDDEN"` pada tipe `KodeError` serta fungsi pembuat `forbiddenError`:

```ts
export type KodeError =
  | "VALIDATION_ERROR"
  | "NOT_FOUND"
  | "CONFLICT"
  | "FORBIDDEN"
  | "INTERNAL";

/** Akses ditolak karena pengguna tidak memiliki izin/role yang sesuai. */
export const forbiddenError = (pesan = "Akses ditolak"): AppError =>
  new AppError(pesan, 403, "FORBIDDEN");
```

**Pemetaan pada `src/errors/error-handler.ts`:**
Fungsi `petakan()` memeriksa `if (error instanceof AppError) return dariAppError(error);` terlebih dahulu. Karena `forbiddenError` mengembalikan instance `AppError` dengan `statusCode: 403` dan `code: "FORBIDDEN"`, `errorHandler` otomatis memetakannya menjadi respons **`403 Forbidden`** dan mencatatnya menggunakan `logger.warn` (karena `statusCode < 500`).

---

### 3. Pengujian `LOG_LEVEL=warn` dibandingkan `LOG_LEVEL=debug` / `info`

Pada **`src/logger/logger.ts`**, setiap level memiliki bobot:
```ts
const bobot: Record<TingkatLog, number> = { debug: 10, info: 20, warn: 30, error: 40 };
```
Baris log dengan bobot lebih kecil dari `LOG_LEVEL` tidak akan dicetak.

* **Saat `LOG_LEVEL=info` (bobot 20):** Muncul log `info` (`"server berjalan"`, `"request selesai"`) sekaligus `warn` (`"request ditolak"`).
* **Saat `LOG_LEVEL=warn` (bobot 30):**
  * **Baris log yang hilang:** Seluruh log level `debug` (bobot 10) dan `info` (bobot 20), yaitu `"server berjalan"`, `"request selesai"`, `"sinyal penghentian diterima"`, dan `"server berhenti dengan bersih"`.
  * **Baris log yang tetap muncul (`stderr`):** Hanya log level **`warn`** (`"request ditolak"`) dan **`error`**.

---

### 4. Redaksi Field `password` menjadi `[REDACTED]`

Pada **`src/logger/logger.ts`**, himpunan `KUNCI_SENSITIF` memuat `"password"`, `"katasandi"`, `"token"`, `"authorization"`, `"secret"`, dan `"cookie"`. Fungsi rekursif `redaksi()` memeriksa seluruh kunci objek (termasuk objek bersarang) dan mengganti nilainya menjadi `"[REDACTED]"` sebelum ditulis ke log.

**Contoh Pemanggilan:**
```ts
logger.info("percobaan login", {
  email: "admin@perpus.id",
  password: "PasswordRahasia123",
});
```

**Output JSON pada Log:**
```json
{
  "waktu": "2026-12-18T12:48:00.000Z",
  "tingkat": "info",
  "pesan": "percobaan login",
  "email": "admin@perpus.id",
  "password": "[REDACTED]"
}
```

---

### 5. Mengapa `uncaughtException` Menghentikan Proses, sedangkan `unhandledRejection` Tidak Selalu?

* **`uncaughtException`:** Menandakan kesalahan sinkron yang tidak tertangani dan merusak alur eksekusi utama sehingga **state proses di memori tidak lagi terjamin konsisten**. Jika dibiarkan tetap berjalan, server berisiko menyebabkan kebocoran memori atau data korup. Oleh karena itu, proses harus mencatat error, menutup koneksi database (`prisma.$disconnect()`), lalu berhenti (`process.exit(1)`).
* **`unhandledRejection`:** Umumnya terjadi pada satu operasi asinkron (`Promise`) tertentu yang gagal (misalnya satu query atau request eksternal timeout), sehingga belum tentu merusak state keseluruhan proses Node.js. Selama error tersebut dicatat dengan `logger.error` untuk ditindaklanjuti, server masih dapat tetap melayani request lain yang sehat tanpa menyebabkan *downtime* total.

---

### 6. Contoh Nilai Environment yang Salah & Pesan Error Saat Start

Ubah variabel `PORT` pada file `.env` menjadi nilai yang bukan bilangan bulat positif:

```env
PORT=abc
```

Saat menjalankan server (`npm run dev`), fungsi `bacaAngka("PORT", 3012)` pada `src/config/env.ts` langsung menghentikan proses (*fail-fast*) **sebelum server membuka port** dengan pesan:

```text
Error: Konfigurasi PORT harus bilangan bulat positif, diterima "abc"
```
![Hasil](screenshot/ujienvabc2.png)
---

## Cara Menjalankan Proyek

```powershell
cd Pertemuan_12/Latihan
npm install
npx prisma generate
npx prisma db push
npm run dev
```