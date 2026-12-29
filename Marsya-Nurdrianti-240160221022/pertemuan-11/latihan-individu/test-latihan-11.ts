import { app, cariDenganParameter } from './latihan-11.js';
import type { Server } from 'node:http';

const server: Server = app.listen(0);
const address = server.address();
if (!address || typeof address === 'string') throw new Error('Server test gagal dimulai');
const base = `http://127.0.0.1:${address.port}`;
const results: Array<{ name: string; pass: boolean }> = [];

async function request(name: string, path: string, init?: RequestInit, expected?: number, verify?: (r: Response, body: any) => boolean) {
  const response = await fetch(base + path, init);
  const body = await response.json().catch(() => ({}));
  const pass = response.status === expected && (!verify || verify(response, body));
  results.push({ name, pass });
  console.log(`${pass ? 'PASS' : 'FAIL'} ${name} — HTTP ${response.status}`);
  return response;
}
const post = (body: unknown): RequestInit => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

try {
  await request('Status absensi tidak valid ditolak', '/api/absensi', post({ nim: '240160221022', nama: 'Marsya', mataKuliah: 'Backend', status: 'BOLOS' }), 400);
  await request('Format NIM bukan angka ditolak', '/api/absensi', post({ nim: '240160221XYZ', nama: 'Marsya', mataKuliah: 'Backend', status: 'HADIR' }), 400);
  await request('Nama mata kuliah terlalu pendek ditolak', '/api/absensi', post({ nim: '240160221022', nama: 'Marsya', mataKuliah: 'PB', status: 'HADIR' }), 400);
  await request('Origin terdaftar mendapat CORS header', '/health', { headers: { Origin: 'http://localhost:3000' } }, 200, (r) => r.headers.get('access-control-allow-origin') === 'http://localhost:3000');
  await request('Origin tidak terdaftar tidak mendapat CORS header', '/health', { headers: { Origin: 'http://attacker-evil-site.com' } }, 200, (r) => r.headers.get('access-control-allow-origin') === null);
  await request('Helmet memasang security headers', '/health', undefined, 200, (r) => r.headers.get('x-content-type-options') === 'nosniff' && r.headers.get('x-frame-options') === 'SAMEORIGIN');
  for (let i = 1; i <= 4; i++) {
    await request(`Rate limit request ke-${i}`, '/api/absensi', post({ nim: '240160221022', nama: 'Marsya', mataKuliah: 'Backend', status: 'HADIR' }), i <= 3 ? 201 : 429,
      i === 4 ? (_r, body) => body.success === false && body.retryAfterSeconds === 10 : undefined);
  }
  const injection = cariDenganParameter("' OR '1'='1");
  const injectionPass = injection.length === 0;
  results.push({ name: 'Payload SQL injection diperlakukan sebagai teks literal', pass: injectionPass });
  console.log(`${injectionPass ? 'PASS' : 'FAIL'} Uji payload SQL injection sebagai teks literal`);
} finally {
  await new Promise<void>((resolve, reject) => server.close((err) => err ? reject(err) : resolve()));
}
const passed = results.filter((x) => x.pass).length;
console.log(`\nHasil: ${passed}/${results.length} pengujian PASS`);
if (passed !== results.length) process.exitCode = 1;
