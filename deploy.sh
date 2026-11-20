#!/usr/bin/env bash
set -e

# ==============================================================================
# StudyHub Deployment Script for VPS (arul.cc.cd / 100.121.100.102)
# ==============================================================================

VPS_HOST="root@100.121.100.102"
REMOTE_DIR="/var/www/web-study"
SERVICE_NAME="web-study.service"

echo ">>> [1/4] Building Vite React frontend production bundle..."
cd client
npm run build
cd ..

echo ">>> [2/4] Syncing application files to VPS ($VPS_HOST:$REMOTE_DIR)..."
ssh $VPS_HOST "mkdir -p $REMOTE_DIR $REMOTE_DIR/server/storage/materials $REMOTE_DIR/client/dist"

rsync -avzu --delete \
  --exclude 'node_modules' \
  --exclude 'client/node_modules' \
  --exclude '.git' \
  --exclude 'server/db/data/backup' \
  --exclude 'server/data/studyhub.db*' \
  --filter='P /server/db/data/md/**' \
  --filter='P /server/storage/materials/**' \
  package.json package-lock.json \
  server \
  scripts \
  $VPS_HOST:$REMOTE_DIR/

rsync -avzu --delete client/dist/ $VPS_HOST:$REMOTE_DIR/client/dist/

echo ">>> [3/4] Installing production dependencies and syncing database on VPS..."
ssh $VPS_HOST "bash -s" << 'EOF'
  cd /var/www/web-study
  npm install --omit=dev
  node server/db/seeders.js

  # Setup systemd service if not present (preserve existing unit with production env vars)
  if [ ! -f /etc/systemd/system/web-study.service ]; then
    cat << 'SERVICE_EOF' > /etc/systemd/system/web-study.service
[Unit]
Description=StudyHub CBT & Exam Platform
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=/var/www/web-study
ExecStart=/usr/bin/node server/server.js
Restart=always
RestartSec=5
Environment=NODE_ENV=production
Environment=PORT=3000

[Install]
WantedBy=multi-user.target
SERVICE_EOF
  fi

  systemctl daemon-reload
  systemctl enable web-study.service
  fuser -k 3000/tcp || true
  systemctl restart web-study.service
EOF

echo ">>> [4/4] Verifying Nginx & service status..."
ssh $VPS_HOST "systemctl status web-study.service --no-pager"

echo "=============================================================================="
echo " StudyHub deployed successfully to https://arul.cc.cd"
echo "=============================================================================="
