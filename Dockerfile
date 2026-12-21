FROM node:24-alpine

WORKDIR /app

COPY package.json ./
RUN npm install --legacy-peer-deps

COPY . .
RUN npm run build

ENV NODE_ENV=production
ENV PORT=3001
ENV DATABASE_PATH=/app/data/caremesh.db

EXPOSE 3001
VOLUME ["/app/data"]

CMD ["npx", "tsx", "server/index.ts"]
