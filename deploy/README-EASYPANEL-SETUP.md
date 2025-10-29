Backend (API)
- Tipo: Dockerfile existente
- Contexto: `server/`
- Porta: `3001`
- Variáveis de ambiente sugeridas:
  - `PORT=3001`
  - `ORIGIN=https://SEU_DOMINIO_FRONT`
  - `JWT_SECRET=defina_um_segredo_forte`
  - `JWT_EXPIRES=7d` (opcional)
  - `SEED_ADMIN_EMAIL=admin@empresa.com`
  - `SEED_ADMIN_PASSWORD=SenhaForte123!`
- Healthcheck: Path `/api/health`, Porta `3001`
- Volume: mapear para `/app/server/data`

Frontend (Site)
- Opção 1 — Static Site (recomendado):
  - Buildpack/Nixpacks: instalar `npm ci` e construir `npm run build`
  - Diretório estático: `dist`
  - Variáveis de build (se usar API): `VITE_API_URL=https://SEU_DOMINIO_API`
- Opção 2 — Dockerfile (caso precise processo): usar `deploy/frontend.Dockerfile`

Pós-deploy
- Testar `https://SEU_DOMINIO_API/api/health` -> `{ ok: true }`
- Acessar frontend e logar com usuário seed definido nas ENV.
