FROM alpine:3.22 AS base
RUN apk add --no-cache nodejs

FROM base AS dependencies
RUN apk add --no-cache npm
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

FROM base AS runtime
WORKDIR /app

RUN addgroup -S node && adduser -S -D -H -G node node

COPY --from=dependencies /app/node_modules ./node_modules
COPY server.js ./

USER node
HEALTHCHECK --interval=10s --timeout=3s --start-period=10s --retries=3 CMD ["node", "-e", "fetch('http://127.0.0.1:3001/health').then(r => { if (!r.ok) process.exitCode = 1 }).catch(() => { process.exitCode = 1 })"]
CMD ["node", "server.js"]