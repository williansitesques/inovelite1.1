Deploy na VPS (Ubuntu/Debian)

Este projeto possui:
- Frontend: Vite + React (pasta raiz)
- Backend: Node/Express (pasta `server/`) com persistência simples em `server/data/users.json` e JWT via cookie

Requisitos
- Ubuntu/Debian com acesso sudo
- Node.js 18+ (ou 20+)
- Nginx
- Domínio (opcional, para HTTPS)

1) Preparar servidor
- `sudo apt update && sudo apt install -y nginx ufw`
- `curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -`
- `sudo apt install -y nodejs`
- Firewall (opcional): `sudo ufw allow OpenSSH && sudo ufw allow 80 && sudo ufw allow 443 && sudo ufw enable`

2) Estrutura e upload do código
- `sudo mkdir -p /var/www/inove/app`
- `sudo mkdir -p /var/www/inove/server`
- Envie a raiz do projeto para `/var/www/inove/app` e a pasta `server/` para `/var/www/inove/server`.

3) Backend (server)
- Crie `/var/www/inove/server/.env`:
  - `PORT=3001`
  - `ORIGIN=https://inovelite.inovebrindes.com`
  - `JWT_SECRET=altere_este_segredo`
  - `JWT_EXPIRES=7d`
  - Opcional: `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`
- `cd /var/www/inove/server && npm ci`

Systemd
- Crie `/etc/systemd/system/inove-auth.service`:
  - [Unit]
    Description=Inove Auth Server
    After=network.target
  - [Service]
    Type=simple
    WorkingDirectory=/var/www/inove/server
    ExecStart=/usr/bin/node src/index.js
    Restart=always
    Environment=NODE_ENV=production
  - [Install]
    WantedBy=multi-user.target
- `sudo systemctl daemon-reload && sudo systemctl enable --now inove-auth`
- `sudo journalctl -u inove-auth -f`

PM2 (alternativa)
- `sudo npm i -g pm2`
- `cd /var/www/inove/server && pm2 start src/index.js --name inove-auth --env production`
- `pm2 save && pm2 startup`

4) Frontend (app)
- `cd /var/www/inove/app && npm ci && npm run build`
- Saída: `/var/www/inove/app/dist`

5) Nginx
- Crie `/etc/nginx/sites-available/inove`:
  - server {
      listen 80;
      server_name inovelite.inovebrindes.com;
      root /var/www/inove/app/dist;
      index index.html;
      location / { try_files $uri $uri/ /index.html; }
      location /api/ {
        proxy_pass http://127.0.0.1:3001/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
      }
    }
- `sudo ln -s /etc/nginx/sites-available/inove /etc/nginx/sites-enabled/inove`
- `sudo nginx -t && sudo systemctl reload nginx`

6) HTTPS (opcional)
- `sudo apt install -y certbot python3-certbot-nginx`
- `sudo certbot --nginx -d inovelite.inovebrindes.com`

7) Dicas
- Defina `ORIGIN` no backend para o domínio do frontend.
- Com `NODE_ENV=production`, o cookie é `secure`; use HTTPS.
- Persistência: `/var/www/inove/server/data/users.json`.
- Saúde: `curl http://127.0.0.1:3001/api/health`.
