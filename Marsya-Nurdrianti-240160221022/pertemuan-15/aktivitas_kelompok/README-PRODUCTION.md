# Panduan menjalankan SI-VA Backend pada production

## Persyaratan
- Node.js 24 atau lebih baru
- npm
- SQLite (file database disimpan pada folder `prisma`)
- Docker Engine + Docker Compose (opsional)

## Menjalankan secara lokal

```bash
npm ci
cp .env.example .env
```

Pada Windows PowerShell gunakan `Copy-Item .env.example .env`. Untuk menjalankan secara lokal, ubah `DATABASE_URL` pada `.env` menjadi `file:./prisma/dev.db`.

```bash
npm run preflight
npm run prisma:generate
npm run prisma:migrate
npm run build
npm start
```

Build harus menghasilkan `dist/server.js`. API berjalan pada `http://localhost:3000` (atau port dari `PORT`).

## Endpoint pemeriksaan
- `GET /health`: liveness proses HTTP; mengembalikan HTTP 200 jika proses merespons.
- `GET /ready`: readiness; menjalankan query database dan mengembalikan HTTP 200 jika database siap, atau HTTP 503 jika database tidak tersedia.
- `GET /api/health`: alias kompatibilitas untuk health check lama.

## Environment
| Variabel | Wajib production | Keterangan |
|---|---:|---|
| `NODE_ENV` | Ya | Gunakan `production` |
| `PORT` | Ya | Bilangan bulat 1–65535 |
| `DATABASE_URL` | Ya | URL SQLite berawalan `file:` |
| `LOG_LEVEL` | Ya | `info`, `warn`, `error`, atau `silent` |
| `SHUTDOWN_TIMEOUT_MS` | Ya | 1000–120000 ms; batas graceful shutdown |

Validasi aplikasi mengumpulkan kesalahan environment dan menampilkannya dalam satu error. `npm run preflight` memeriksa variabel sebelum deployment dan mengembalikan exit code 1 jika tidak valid.

## Docker Compose

```bash
cp .env.example .env
# Pastikan DATABASE_URL=file:/app/prisma/dev.db untuk container
npm run preflight
docker compose up --build -d
```

Compose menjalankan satu layanan API, meneruskan port host dari `PORT`, menyimpan data SQLite pada named volume, dan memeriksa `/ready`. Untuk menghentikan layanan: `docker compose down`. Volume database tetap ada; hapus secara sengaja dengan `docker compose down -v`.

## Graceful shutdown

Saat menerima `SIGTERM` atau `SIGINT`, server berhenti menerima koneksi baru, menunggu request aktif selesai, lalu menutup koneksi Prisma. Jika batas `SHUTDOWN_TIMEOUT_MS` terlampaui, proses keluar dengan exit code 1.

## Catatan pengujian request aktif

Untuk membuktikan request aktif tidak terputus, jalankan endpoint yang membutuhkan waktu (atau tambahkan endpoint uji sementara), mulai request, lalu kirim SIGTERM saat request berlangsung. Pastikan respons request selesai sebelum proses keluar. Jangan mengirim SIGTERM sebelum request benar-benar tercatat diterima.
