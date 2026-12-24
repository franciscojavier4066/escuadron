FROM node:22-alpine AS construir
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY scripts ./scripts
COPY client ./client
RUN npm run build

FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY server ./server
COPY --from=construir /app/dist/web ./dist/web
ENV PORT=8080 CLIENTE=/app/dist/web
EXPOSE 8080
USER node
CMD ["node", "server/server.js"]
