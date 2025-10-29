Guia de Deploy no EasyPanel (Frontend + Backend)

Visão geral
- Frontend: Vite/React na raiz do repositório. Build gera `dist/`.
- Backend: Node/Express em `server/`, porta `3001`, dados em `server/data`.

Pré‑requisitos
- Domínios/URLs para frontend e backend (ou subdomínios).
- Definir um segredo forte para `JWT_SECRET`.

1) Backend (API)
- Fonte
  - Caminho de Construção: `server`
- Construção: Nixpacks
- Comandos
  - Instalação: `npm ci`
  - Construção: (em branco)
  - Início: `node src/index.js`
- Porta exposta: `3001`
- Variáveis de ambiente (ENV)
  - `PORT=3001`
  - `ORIGIN=https://SEU_DOMINIO_FRONT` (URL pública do frontend)
  - `JWT_SECRET=uma_senha_bem_secreta`
  - `JWT_EXPIRES=7d` (opcional)
  - `SEED_ADMIN_EMAIL=seu.email@dominio.com`
  - `SEED_ADMIN_PASSWORD=SenhaForte123!`
- Storage persistente
  - Monte um volume em `/app/server/data` para não perder usuários.
- Health Check
  - Path: `/api/health`, Porta: `3001`.

2) Frontend (Vite)
- Fonte
  - Caminho de Construção: `/`
- Construção: Nixpacks
- Comandos
  - Instalação: `npm ci`
  - Construção: `npm run build`
- Como servir
  - Static Site: selecione diretório `dist`.
  - Caso use app Node: Início `npx serve -s dist -l 8080` e Porta `8080`.
- Variáveis de build (se necessário)
  - `VITE_API_URL=https://SEU_DOMINIO_API`
  - Sempre que `VITE_*` mudar, refaça o build.

3) Testes rápidos pós‑deploy
- Backend: acesse `https://SEU_DOMINIO_API/api/health` → `{ ok: true }`.
- Frontend: realize login com os dados do admin seed (definidos nas ENV acima).

4) Dicas
- Para ambiente local, use `server/.env.example` como base para `.env`.
- Ajuste `ORIGIN` do backend para o domínio final do frontend.

