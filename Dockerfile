FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ARG NEXT_PUBLIC_HEALTH_MERGE=on
ENV NEXT_PUBLIC_HEALTH_MERGE=$NEXT_PUBLIC_HEALTH_MERGE
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/content ./content
EXPOSE 3000
CMD ["node", "server.js"]
