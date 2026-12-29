# ---------- Tahap build ----------
FROM node:22-alpine AS build 
WORKDIR /app

# Lockfile dipakai agar versi dependency pada image sama dengan versi yang diuji.
COPY package.json package-lock.json ./
RUN npm ci

COPY tsconfig.json tsconfig.build.json ./
COPY app.ts server.ts ./
COPY src ./src
RUN npm run build && npm prune --omit=dev

# ---------- Tahap runtime ----------
FROM node:22-alpine AS runtime
WORKDIR /app

# NODE_ENV menentukan validasi konfigurasi; PORT disamakan dengan dokumentasi.
ENV NODE_ENV=production
ENV PORT=3015

COPY --from=build /app/package.json ./package.json
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist

# Proses berjalan sebagai pengguna tanpa hak istimewa. Folder data disiapkan
# karena contoh ini menulis berkas SQLite pada volume terpisah bila dipakai.
RUN mkdir -p /app/data && chown -R node:node /app
USER node

EXPOSE 3015

# Healthcheck memakai endpoint liveness, bukan readiness, agar container tidak
# dianggap gagal hanya karena dependency eksternal sedang tidak tersedia.
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3015)+'/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "dist/server.js"]