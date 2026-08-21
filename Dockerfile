# ============================================================
# Stage 1: Build the Next.js application
# ============================================================
FROM node:20-slim AS builder

LABEL maintainer="Darshan Patil"
LABEL app="forecastify"

WORKDIR /app

COPY package*.json ./

RUN npm ci --prefer-offline

COPY . .

# Next.js needs NEXT_PUBLIC_* vars at build time for static page generation
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY
ENV NEXT_PUBLIC_SUPABASE_URL=$NEXT_PUBLIC_SUPABASE_URL
ENV NEXT_PUBLIC_SUPABASE_ANON_KEY=$NEXT_PUBLIC_SUPABASE_ANON_KEY

# Dummy server keys for Next.js build step (overridden at runtime by K8s secrets)
ENV GROQ_API_KEY="dummy_key"
ENV GROQ_API_KEY_2="dummy_key"
ENV GROQ_API_KEY_3="dummy_key"
ENV GEMINI_API_KEY="dummy_key"
ENV SERPER_API_KEY="dummy_key"

RUN npm run build

# ============================================================
# Stage 2: Production image (distroless for minimal attack surface)
# ============================================================
FROM gcr.io/distroless/nodejs20

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# OCI image labels
LABEL org.opencontainers.image.title="Forecastify"
LABEL org.opencontainers.image.description="Smart Demand Forecasting & Inventory Management"
LABEL org.opencontainers.image.source="https://github.com/Darshan1814/Forecastify"

# Copy necessary static assets and standalone server output
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

EXPOSE 3000

CMD ["server.js"]