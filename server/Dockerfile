FROM node:22-alpine AS base
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .

FROM base AS production
ENV NODE_ENV=production
EXPOSE 4000
USER node
CMD ["node", "index.js"]
