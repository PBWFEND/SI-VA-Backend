# Latihan Individu — Pertemuan 14 (Dokumentasi API OpenAPI 3.1)

Struktur disusun mengikuti pola `Latihan-Individu` pada Praktikum Pemrograman Berbasis Web Backend (SI-VA):
- `src/docs/{skema,openapi,halaman}.ts` & `src/docs/docs.routes.ts`
- `src/errors/{app-error,error-handler}.ts`
- `src/middleware/{not-found.middleware,request-context.middleware}.ts`
- `src/routes/buku.routes.ts`, `src/controller/buku.controller.ts`, `src/service/buku.service.ts`, `src/validation/buku.validation.ts`
- `tests/{helpers.ts,unit/dokumen.test.ts,integration/integrasi.test.ts}`

## Cara Menjalankan
```powershell
cd pertemuan-14\latihan-individu
npm install
npm run typecheck
npm test
npm start
