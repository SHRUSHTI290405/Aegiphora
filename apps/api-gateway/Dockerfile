FROM node:22-alpine
WORKDIR /app
COPY package.json ./
COPY apps/api-gateway/package.json apps/api-gateway/package.json
COPY packages/shared/package.json packages/shared/package.json
RUN npm install
COPY . .
RUN npm run build --workspace @aegiphora/api-gateway
EXPOSE 4000
CMD ["node", "apps/api-gateway/dist/server.js"]

