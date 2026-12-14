# Pertemuan 15 — Image production untuk Sistem Informasi Perpustakaan (SI-VA Backend).
# Tujuan: memisahkan tahap build (kompilasi TypeScript + generate Prisma) dari
#         tahap runtime agar image akhir ringkas dan berjalan dengan USER node.

# ---------- Tahap build ----------
FROM node:22-alpine AS build
WORKDIR /app

# Alat kompilasi dibutuhkan bila dependency native SQLite perlu dibangun di Alpine.
RUN apk add --no-cache python3 make g++

COPY package.json package-lock.json ./
RUN npm ci

COPY tsconfig.json tsconfig.build.json prisma.config.ts ./
COPY prisma ./prisma
COPY app.ts server.ts client.ts client-api.ts ./
COPY src ./src
COPY scripts/init-db.ts ./scripts/init-db.ts

RUN npx --no-install prisma generate \
  && npm run build \
  && rm -rf prisma/generated \
  && npm prune --omit=dev

# ---------- Tahap runtime ----------
FROM node:22-alpine AS runtime
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3015

COPY --from=build /app/package.json ./package.json
COPY --from=build /app/prisma.config.ts ./prisma.config.ts
COPY --from=build /app/prisma ./prisma
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist

RUN mkdir -p /app/data && chown -R node:node /app
USER node

EXPOSE 3015

# Healthcheck memakai /health (liveness) agar container tidak dianggap mati
# hanya karena database sedang belum tersedia.
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3015)+'/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["sh", "-c", "node dist/scripts/init-db.js && exec node dist/server.js"]
