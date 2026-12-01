FROM node:26-alpine AS base

WORKDIR /app

FROM base AS client

COPY client/package.json client/package-lock.json ./client/

RUN npm --prefix client ci

COPY client ./client

RUN npm --prefix client run build

FROM base AS server

# prisma generate (postinstall) only needs the variable to be defined
ENV DATABASE_URL=postgresql://localhost/build

# tsconfig.json is there for prisma generate: it picks the import style of the client from it
COPY package.json package-lock.json prisma.config.ts tsconfig.json ./
COPY prisma ./prisma

RUN npm ci

COPY src ./src

RUN npm run build && npm prune --omit=dev

FROM base AS runner

ENV NODE_ENV=production
ENV PORT=3000

COPY --from=server --chown=node:node /app/node_modules ./node_modules
COPY --from=server --chown=node:node /app/dist ./dist
COPY --from=client --chown=node:node /app/client/dist ./client/dist
COPY --chown=node:node package.json prisma.config.ts ./
COPY --chown=node:node prisma ./prisma

USER node

EXPOSE 3000

HEALTHCHECK CMD wget -q --spider http://localhost:$PORT/api/health || exit 1

CMD ["sh", "-c", "node_modules/.bin/prisma migrate deploy && exec node dist/server.js"]
