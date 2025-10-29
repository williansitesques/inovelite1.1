FROM node:18-alpine AS build
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
# Nginx padrão escuta 80
EXPOSE 80
# Opcional: healthcheck via curl
# HEALTHCHECK CMD wget -q -O - http://localhost/ || exit 1
