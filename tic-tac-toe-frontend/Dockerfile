# syntax=docker/dockerfile:1

FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Render: полный URL API в Environment. Compose: пусто — same-origin через nginx.compose.conf.
ARG VITE_API_BASE_URL=
ARG VITE_BASE_PATH=/
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
ENV VITE_BASE_PATH=$VITE_BASE_PATH
RUN npm run build-only

FROM nginx:1.27-alpine
# static — только SPA (Render). compose — прокси на сервис api в docker-compose.
ARG NGINX_CONF=nginx.static.conf
COPY nginx.static.conf nginx.compose.conf /tmp/nginx/
RUN cp "/tmp/nginx/${NGINX_CONF}" /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80