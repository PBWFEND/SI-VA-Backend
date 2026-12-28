# Multi-stage Dockerfile untuk Sistem Informasi Akademik — Mahasiswa API (Prisma 7 + better-sqlite3)
# Memakai node:24-bookworm-slim agar native addon better-sqlite3 dan Prisma engine kompatibel glibc.

FROM node:24-bookworm-slim AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY tsconfig.json tsconfig.build.json prisma.config.ts ./
COPY prisma ./prisma
COPY app.ts server.ts client.ts ./
COPY src ./src
COPY dokumentasi ./dokumentasi

# Generate Prisma Client (hasil berada di ./generated/prisma) lalu build TypeScript ke ./dist
RUN npx prisma generate && npm run build && npm prune --omit=dev

FROM node:24-bookworm-slim AS runtime
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3015

COPY --from=build /app/package.json ./package.json
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/generated ./generated
COPY --from=build /app/prisma ./prisma
COPY --from=build /app/prisma.config.ts ./prisma.config.ts
COPY --from=build /app/dokumentasi ./dokumentasi

RUN mkdir -p /app/data && chown -R node:node /app
USER node

EXPOSE 3015

HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3015)+'/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "dist/server.js"]
