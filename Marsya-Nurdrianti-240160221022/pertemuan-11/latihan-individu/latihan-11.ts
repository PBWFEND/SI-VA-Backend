import express, { type Request, type Response } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';

export const app = express();
const VALID_STATUS_LIST = ['HADIR', 'IZIN', 'SAKIT', 'ALPA'] as const;
export type AbsensiStatus = typeof VALID_STATUS_LIST[number];

app.use(helmet());
app.use(cors({
  origin: (origin, callback) => {
    const allowed = ['http://localhost:3000', 'http://localhost:5173'];
    if (!origin || allowed.includes(origin)) return callback(null, true);
    return callback(null, false);
  },
}));
app.use(express.json({ limit: '100kb' }));

// Limit ketat: maksimal 3 request per 10 detik dari IP yang sama.
export const absensiRateLimit = rateLimit({
  windowMs: 10_000,
  limit: 3,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => res.status(429).json({
    success: false,
    message: 'Terlalu banyak permintaan pencatatan absensi. Silakan coba sesaat lagi.',
    retryAfterSeconds: 10,
  }),
});

export function validateAbsensi(body: unknown): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { valid: false, errors: ['Body harus berupa object JSON'] };
  }
  const data = body as Record<string, unknown>;
  if (typeof data.nim !== 'string' || !/^\d{8,20}$/.test(data.nim.trim())) {
    errors.push('NIM harus berupa 8–20 digit angka');
  }
  if (typeof data.nama !== 'string' || data.nama.trim().length < 2) {
    errors.push('Nama minimal 2 karakter');
  }
  if (typeof data.mataKuliah !== 'string' || data.mataKuliah.trim().length < 3) {
    errors.push('Nama mata kuliah minimal 3 karakter');
  }
  if (typeof data.status !== 'string' || !VALID_STATUS_LIST.includes(data.status.toUpperCase() as AbsensiStatus)) {
    errors.push(`Status absensi tidak valid. Pilihan: ${VALID_STATUS_LIST.join(', ')}`);
  }
  return { valid: errors.length === 0, errors };
}

// Simulasi penyimpanan; parameter diperlakukan sebagai nilai, bukan sintaks SQL.
const absensi: Array<{ nim: string; nama: string; mataKuliah: string; status: AbsensiStatus }> = [];
export function cariDenganParameter(searchQuery: string) {
  const needle = searchQuery.toLowerCase();
  return absensi.filter((row) => row.nama.toLowerCase().includes(needle) || row.mataKuliah.toLowerCase().includes(needle));
}

app.get('/health', (_req: Request, res: Response) => res.status(200).json({ success: true, message: 'API aktif' }));
app.post('/api/absensi', absensiRateLimit, (req: Request, res: Response) => {
  const validation = validateAbsensi(req.body);
  if (!validation.valid) return res.status(400).json({ success: false, message: 'Validasi data absensi gagal', errors: validation.errors });
  const data = req.body as Record<string, string>;
  const record = {
    nim: data.nim.trim(), nama: data.nama.trim(), mataKuliah: data.mataKuliah.trim(),
    status: data.status.toUpperCase() as AbsensiStatus,
  };
  absensi.push(record);
  return res.status(201).json({ success: true, message: 'Absensi berhasil dicatat', data: record });
});
app.get('/api/absensi/search', (req: Request, res: Response) => {
  const q = req.query.q;
  if (typeof q !== 'string') return res.status(400).json({ success: false, message: 'Query q wajib berupa teks' });
  return res.status(200).json({ success: true, data: cariDenganParameter(q) });
});
app.use((_req, res) => res.status(404).json({ success: false, message: 'Endpoint tidak ditemukan' }));

if (process.env.RUN_SERVER === 'true') {
  app.listen(3011, () => console.log('Server latihan berjalan di http://localhost:3011'));
}
