#!/usr/bin/env bash
set -euo pipefail

# Config
DOMAIN=${DOMAIN:-inovelite.inovebrindes.com}
APP_DIR=${APP_DIR:-/var/www/inove/app}
SERVER_DIR=${SERVER_DIR:-/var/www/inove/server}
SITE_NAME=${SITE_NAME:-inove}
NODE_BIN=${NODE_BIN:-/usr/bin/node}

if [[ $EUID -ne 0 ]]; then
  echo "Execute como root: sudo $0"; exit 1; fi

apt update
apt install -y nginx ufw || true
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs

ufw allow OpenSSH || true
ufw allow 80 || true
ufw allow 443 || true
ufw --force enable || true

mkdir -p "$APP_DIR" "$SERVER_DIR"

# Copiar Nginx site
SITE_PATH=/etc/nginx/sites-available/$SITE_NAME
cat > "$SITE_PATH" <<NGINX
server {
  listen 80;
  server_name $DOMAIN;

  root $APP_DIR/dist;
  index index.html;

  location / {
    try_files $uri $uri/ /index.html;
  }

  location /api/ {
    proxy_pass http://127.0.0.1:3001/;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
NGINX

ln -sf "$SITE_PATH" "/etc/nginx/sites-enabled/$SITE_NAME"
nginx -t && systemctl reload nginx

# Backend service
SERVICE_FILE=/etc/systemd/system/inove-auth.service
cat > "$SERVICE_FILE" <<SERVICE
[Unit]
Description=Inove Auth Server
After=network.target

[Service]
Type=simple
WorkingDirectory=$SERVER_DIR
ExecStart=$NODE_BIN src/index.js
Restart=always
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
SERVICE

systemctl daemon-reload
systemctl enable --now inove-auth

# Certbot opcional
if command -v certbot >/dev/null 2>&1; then
  echo "Certbot já instalado. Pulei instalação."
else
  apt install -y certbot python3-certbot-nginx || true
fi

echo "Pronto. Ajuste o .env do backend e rode build do frontend."
echo "Exemplo ORIGIN: https://$DOMAIN"
