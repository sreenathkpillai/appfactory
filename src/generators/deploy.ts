import type { GeneratedFile } from "./types.js";
import type { LoadedConfig } from "../config/loader.js";

export function generateDeploy(config: LoadedConfig): GeneratedFile[] {
  const { slug } = config.app;
  const { domain } = config.app;
  const appName = config.app.name;

  return [
    {
      path: "ecosystem.config.js",
      content: `module.exports = {
  apps: [
    {
      name: "${slug}",
      script: ".next/standalone/server.js",
      env: {
        PORT: 3000,
        HOSTNAME: "0.0.0.0",
        NODE_ENV: "production",
      },
      exec_mode: "fork",
      instances: 1,
      max_memory_restart: "512M",
      error_file: "logs/pm2-error.log",
      out_file: "logs/pm2-out.log",
      merge_logs: true,
      log_date_format: "YYYY-MM-DD HH:mm:ss Z",
    },
  ],
};
`,
    },
    {
      path: "nginx.conf",
      content: `server {
    listen 80;
    server_name ${domain};

    # Redirect to HTTPS (uncomment after certbot setup)
    # return 301 https://$host$request_uri;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 86400;
    }

    gzip on;
    gzip_vary on;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript image/svg+xml;

    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    client_max_body_size 10M;
}

# --- SSL server block (uncomment after running certbot) ---
# server {
#     listen 443 ssl http2;
#     server_name ${domain};
#
#     ssl_certificate /etc/letsencrypt/live/${domain}/fullchain.pem;
#     ssl_certificate_key /etc/letsencrypt/live/${domain}/privkey.pem;
#     include /etc/letsencrypt/options-ssl-nginx.conf;
#     ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;
#
#     location / {
#         proxy_pass http://127.0.0.1:3000;
#         proxy_http_version 1.1;
#         proxy_set_header Upgrade $http_upgrade;
#         proxy_set_header Connection "upgrade";
#         proxy_set_header Host $host;
#         proxy_set_header X-Real-IP $remote_addr;
#         proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
#         proxy_set_header X-Forwarded-Proto $scheme;
#         proxy_cache_bypass $http_upgrade;
#         proxy_read_timeout 86400;
#     }
#
#     gzip on;
#     gzip_vary on;
#     gzip_proxied any;
#     gzip_comp_level 6;
#     gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript image/svg+xml;
#
#     add_header X-Frame-Options "SAMEORIGIN" always;
#     add_header X-Content-Type-Options "nosniff" always;
#     add_header Referrer-Policy "strict-origin-when-cross-origin" always;
#     add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;
#
#     client_max_body_size 10M;
# }
`,
    },
    {
      path: "deploy.sh",
      content: `#!/usr/bin/env bash
# Deploy from LOCAL machine to EC2 via SSH.
#
# Usage:
#   ./deploy.sh                    # Full deploy
#   ./deploy.sh --skip-build       # Skip rebuild
#   ./deploy.sh --skip-migrate     # Skip db push (RECOMMENDED for most deploys)
#   ./deploy.sh --rollback         # Rollback to previous build
#
# Configuration (env vars):
#   EC2_HOST   — EC2 public IP or hostname (required)
#   EC2_KEY    — Path to SSH private key (default: ~/.ssh/id_rsa)
#   EC2_USER   — SSH user (default: ubuntu)
#   BRANCH     — Git branch (default: main)

set -euo pipefail

EC2_HOST="\${EC2_HOST:?'EC2_HOST is required.'}"
EC2_KEY="\${EC2_KEY:-\$HOME/.ssh/id_rsa}"
EC2_USER="\${EC2_USER:-ubuntu}"
BRANCH="\${BRANCH:-main}"
APP_DIR="/home/\${EC2_USER}/${slug}"

SKIP_BUILD=false; SKIP_MIGRATE=false; ROLLBACK=false

for arg in "$@"; do
    case "$arg" in
        --skip-build)   SKIP_BUILD=true ;;
        --skip-migrate) SKIP_MIGRATE=true ;;
        --rollback)     ROLLBACK=true ;;
        --help|-h) echo "Usage: ./deploy.sh [--skip-build] [--skip-migrate] [--rollback]"; exit 0 ;;
        *) echo "Unknown flag: $arg"; exit 1 ;;
    esac
done

RED='\\033[0;31m'; GREEN='\\033[0;32m'; YELLOW='\\033[1;33m'; BLUE='\\033[0;34m'; BOLD='\\033[1m'; NC='\\033[0m'
log()  { echo -e "\${GREEN}[✓]\${NC} $1"; }
info() { echo -e "\${BLUE}[→]\${NC} $1"; }
warn() { echo -e "\${YELLOW}[!]\${NC} $1"; }
err()  { echo -e "\${RED}[✗]\${NC} $1"; exit 1; }

DEPLOY_START=$(date +%s)
step_start() { STEP_START=$(date +%s); info "$1"; }
step_done()  { local elapsed=$(( $(date +%s) - STEP_START )); log "$1 \${BLUE}(\${elapsed}s)\${NC}"; }

ssh_cmd() {
    ssh -o StrictHostKeyChecking=no -o ConnectTimeout=10 -i "$EC2_KEY" "\${EC2_USER}@\${EC2_HOST}" "$1"
}

echo ""
echo -e "\${BOLD}=========================================\${NC}"
echo -e "\${BOLD}  ${appName} — Deploy\${NC}"
echo -e "\${BOLD}=========================================\${NC}"
echo -e "  Host:   \${BOLD}\${EC2_USER}@\${EC2_HOST}\${NC}"
echo -e "  Branch: \${BOLD}\${BRANCH}\${NC}"
echo ""

[ ! -f "$EC2_KEY" ] && err "SSH key not found: $EC2_KEY"

step_start "Testing SSH connection..."
ssh_cmd "echo ok" > /dev/null 2>&1 || err "Cannot connect to \${EC2_USER}@\${EC2_HOST}"
step_done "SSH connection OK"

if [ "$ROLLBACK" = true ]; then
    warn "Rolling back to previous build..."
    ssh_cmd "cd \${APP_DIR} && [ -d .next.backup ] || exit 1 && rm -rf .next && mv .next.backup .next && source .env 2>/dev/null || true && pm2 reload ecosystem.config.js && sleep 3 && curl -sf http://localhost:3000/api/health || echo 'WARNING: Health check failed'"
    log "Rollback complete"; exit 0
fi

step_start "Pulling latest code (branch: \${BRANCH})..."
ssh_cmd "cd \${APP_DIR} && git fetch origin && git checkout \${BRANCH} && git pull origin \${BRANCH}"
step_done "Code updated"

step_start "Installing dependencies..."
ssh_cmd "cd \${APP_DIR} && npm ci --prefer-offline"
step_done "Dependencies installed"

step_start "Generating Prisma client..."
ssh_cmd "cd \${APP_DIR} && npx prisma generate"
step_done "Prisma client generated"

if [ "$SKIP_MIGRATE" = false ]; then
    step_start "Pushing database schema..."
    ssh_cmd "cd \${APP_DIR} && source .env 2>/dev/null && npx prisma db push"
    step_done "Schema pushed"
else
    warn "Skipping db push (--skip-migrate)"
fi

if [ "$SKIP_BUILD" = false ]; then
    step_start "Building Next.js (standalone)..."
    ssh_cmd "cd \${APP_DIR} && [ -d .next ] && rm -rf .next.backup && cp -a .next .next.backup || true"
    info "Previous build backed up"
    ssh_cmd "cd \${APP_DIR} && source .env 2>/dev/null && npm run build"
    step_done "Build complete"

    step_start "Copying static assets into standalone..."
    ssh_cmd "cd \${APP_DIR} && cp -r public .next/standalone/public && cp -r .next/static .next/standalone/.next/static"
    step_done "Static assets copied"
else
    warn "Skipping build (--skip-build)"
fi

step_start "Reloading application..."
ssh_cmd "cd \${APP_DIR} && source .env 2>/dev/null || true && pm2 reload ecosystem.config.js"
step_done "Application reloaded"

step_start "Running health check..."
sleep 3
HEALTH=$(ssh_cmd "curl -sf http://localhost:3000/api/health" 2>/dev/null || echo "FAIL")
if echo "$HEALTH" | grep -q '"status":"ok"'; then
    step_done "Health check passed"
else
    warn "Health check failed — response: \${HEALTH}"
    warn "Check logs: ssh \${EC2_USER}@\${EC2_HOST} 'pm2 logs ${slug} --lines 50'"
fi

step_start "Reloading Nginx..."
ssh_cmd "sudo nginx -t && sudo systemctl reload nginx"
step_done "Nginx reloaded"

DEPLOY_ELAPSED=$(( $(date +%s) - DEPLOY_START ))
echo ""
echo -e "\${GREEN}=========================================\${NC}"
echo -e "\${GREEN}  Deploy complete! (\${DEPLOY_ELAPSED}s)\${NC}"
echo -e "\${GREEN}=========================================\${NC}"
echo -e "  URL: http://\${EC2_HOST}"
echo -e "  Rollback: \${BOLD}./deploy.sh --rollback\${NC}"
echo ""
`,
    },
    {
      path: "scripts/setup-ec2.sh",
      content: `#!/usr/bin/env bash
# One-time EC2 setup (Ubuntu 24.04 LTS)
# Usage: ssh ubuntu@<EC2_IP> then run this script

set -euo pipefail

RED='\\033[0;31m'; GREEN='\\033[0;32m'; YELLOW='\\033[1;33m'; BLUE='\\033[0;34m'; NC='\\033[0m'
log()  { echo -e "\${GREEN}[✓]\${NC} $1"; }
info() { echo -e "\${BLUE}[i]\${NC} $1"; }
warn() { echo -e "\${YELLOW}[!]\${NC} $1"; }
err()  { echo -e "\${RED}[✗]\${NC} $1"; exit 1; }

APP_DIR="\${APP_DIR:-$(cd "$(dirname "$0")/.." && pwd)}"
REPO_URL="\${REPO_URL:-}"

echo ""; echo "========================================="; echo "  ${appName} — EC2 Setup"; echo "========================================="; echo ""

info "Updating system packages..."
sudo apt-get update -qq
sudo apt-get upgrade -y -qq
sudo apt-get install -y -qq curl git nginx certbot python3-certbot-nginx
log "System packages installed"

if ! command -v node &>/dev/null || [[ "$(node -v)" != v22* ]]; then
    info "Installing Node.js 22 LTS..."
    curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
    sudo apt-get install -y -qq nodejs
fi
log "Node.js $(node -v) installed"

if ! command -v pm2 &>/dev/null; then
    info "Installing PM2 globally..."
    sudo npm install -g pm2
    pm2 startup systemd -u ubuntu --hp /home/ubuntu | tail -1 | sudo bash || true
fi
log "PM2 $(pm2 -v) installed"

if [ ! -d "$APP_DIR" ]; then
    if [ -z "$REPO_URL" ]; then
        err "REPO_URL not set and $APP_DIR does not exist."
    fi
    info "Cloning repository..."
    git clone "$REPO_URL" "$APP_DIR"
else
    info "Repository already exists at $APP_DIR"
fi
cd "$APP_DIR"
log "Working directory: $APP_DIR"

if [ ! -f .env ]; then
    info "Creating .env template..."
    cat > .env <<'ENVEOF'
DATABASE_URL="postgresql://user:pass@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require"
NEXTAUTH_SECRET="CHANGE_ME_run_openssl_rand_-base64_32"
NEXTAUTH_URL="http://YOUR_EC2_PUBLIC_IP"
ENVEOF
    warn ".env template created — edit it with real values!"
else
    log ".env file already exists"
fi

info "Installing npm dependencies..."
npm ci --prefer-offline
log "Dependencies installed"

info "Generating Prisma client..."
npx prisma generate
log "Prisma client generated"

info "Pushing database schema..."
npx prisma db push || warn "DB push failed — check DATABASE_URL in .env"

info "Building Next.js (standalone)..."
npm run build
log "Build complete"

info "Copying static assets into standalone..."
cp -r public .next/standalone/public
cp -r .next/static .next/standalone/.next/static
log "Static assets copied"

mkdir -p logs
log "Logs directory created"

info "Configuring Nginx..."
sudo cp nginx.conf /etc/nginx/sites-available/${slug}
sudo ln -sf /etc/nginx/sites-available/${slug} /etc/nginx/sites-enabled/${slug}
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
log "Nginx configured and reloaded"

info "Starting application with PM2..."
pm2 start ecosystem.config.js
pm2 save
log "Application started"

info "Waiting for app to start..."
sleep 3
if curl -sf http://localhost:3000/api/health > /dev/null 2>&1; then
    log "Health check passed!"
else
    warn "Health check failed — check logs: pm2 logs ${slug}"
fi

echo ""
echo "========================================="; echo "  Setup Complete!"; echo "========================================="
echo ""
echo "Next steps:"
echo "  1. Edit .env: nano $APP_DIR/.env"
echo "  2. Restart: pm2 reload ${slug}"
echo "  3. SSL: sudo certbot --nginx -d ${domain}"
echo "  4. Deploy updates: ./deploy.sh --skip-migrate"
echo ""
`,
    },
  ];
}
