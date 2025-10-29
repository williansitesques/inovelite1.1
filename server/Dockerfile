FROM node:18-alpine

WORKDIR /app

# Copia apenas manifests primeiro para cache de dependências
COPY package.json package-lock.json* ./

RUN npm ci --only=production

# Copia o restante do código
COPY . .

# Porta padrão do app
ENV PORT=3001
EXPOSE 3001

# Cria diretório de dados e garante permissões
RUN mkdir -p /app/server/data && chown -R node:node /app

USER node

CMD ["node", "src/index.js"]
