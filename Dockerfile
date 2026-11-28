# Dumbravéni Iskola – Payload CMS + Next.js (standalone)
FROM node:22-alpine AS base
RUN apk add --no-cache libc6-compat && corepack enable

FROM base AS deps
WORKDIR /app
COPY package.json pnpm-lock.yaml .npmrc ./
RUN pnpm install --frozen-lockfile

FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
# A build nem nyúl az adatbázishoz (minden oldal dinamikus), de a confighoz kell egy titok.
RUN PAYLOAD_SECRET=build-only DATABASE_URL=file:/tmp/build.db pnpm build

# Egyszeri mintatartalom-betöltéshez (docker compose --profile seed run --rm --build seed)
# Ugyanazzal a felhasználóval (1001) fut, mint a web konténer, különben a /data fájljai
# root tulajdonúak lesznek és a web nem tud írni bennük ("readonly database").
FROM builder AS seeder
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOME=/tmp
RUN addgroup -S -g 1001 nodejs && adduser -S -u 1001 -G nodejs nextjs
USER nextjs
CMD ["node_modules/.bin/payload", "run", "src/seed/index.ts"]

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
RUN addgroup -S -g 1001 nodejs && adduser -S -u 1001 -G nodejs nextjs \
  && mkdir -p /data/media && chown -R nextjs:nodejs /data
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
USER nextjs
VOLUME ["/data"]
EXPOSE 3000
CMD ["node", "server.js"]
