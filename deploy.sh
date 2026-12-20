#!/usr/bin/env bash
set -Eeuo pipefail

# YELUOH TRADING production deployment for Ubuntu/Debian (no Docker).
# Override these values with environment variables when needed.
REPO_URL="${REPO_URL:-https://github.com/Cyanovap/Yeluoh-website-main.git}"
DEPLOY_BRANCH="${DEPLOY_BRANCH:-main}"
APP_ROOT="${APP_DIR:-/var/www/yeluoh-website-main}"
APP_USER="${APP_USER:-yeluoh-web}"
APP_PORT="${APP_PORT:-3000}"
NODE_MAJOR="24"
PNPM_VERSION="11.6.0"
CONFIG_DIR="/etc/yeluoh-website"
DOMAIN_FILE="$CONFIG_DIR/domain"
EMAIL_FILE="$CONFIG_DIR/letsencrypt-email"
NGINX_SITE="/etc/nginx/sites-available/yeluoh-website-main"
SERVICE_FILE="/etc/systemd/system/yeluoh-website.service"
LOG_FILE="/var/log/yeluoh-deploy.log"

if [[ "${EUID}" -ne 0 ]]; then
  echo "Run as root: sudo bash deploy.sh" >&2
  exit 1
fi

mkdir -p "$(dirname "$LOG_FILE")"
touch "$LOG_FILE"
chmod 640 "$LOG_FILE"
exec > >(tee -a "$LOG_FILE") 2>&1

log() { printf '\n[%s] %s\n' "$(date '+%F %T')" "$*"; }
die() { log "Error: $*"; exit 1; }

show_status() {
  log "Current status"
  for unit in yeluoh-website nginx; do
    if systemctl is-active --quiet "$unit"; then
      printf '  %-18s Running\n' "$unit"
    else
      printf '  %-18s Not running\n' "$unit"
    fi
  done

  if [[ -L "$APP_ROOT/current" ]]; then
    printf '  Current release   %s\n' "$(readlink -f "$APP_ROOT/current")"
  else
    echo "  Current release   Not deployed"
  fi

  if [[ -f "$DOMAIN_FILE" ]]; then
    local saved_domain
    saved_domain="$(<"$DOMAIN_FILE")"
    printf '  Bound domain      %s\n' "$saved_domain"
    if command -v curl >/dev/null 2>&1 && curl --connect-timeout 2 --max-time 5 -fsS "http://127.0.0.1:${APP_PORT}/" -o /dev/null; then
      echo "  Health check      OK (localhost:${APP_PORT})"
    else
      echo "  Health check      Failed or not started"
    fi
    if [[ -f "/etc/letsencrypt/live/${saved_domain}/fullchain.pem" ]] && command -v openssl >/dev/null 2>&1; then
      printf '  TLS expiry        %s\n' "$(openssl x509 -enddate -noout -in "/etc/letsencrypt/live/${saved_domain}/fullchain.pem" | cut -d= -f2-)"
    else
      echo "  TLS certificate   Not issued"
    fi
  else
    echo "  Bound domain      Enter during initial deployment"
  fi
}

report_failure() {
  local code=$?
  if [[ "$code" -ne 0 ]]; then
    local current_release=""
    current_release="$(readlink -f "$APP_ROOT/current" 2>/dev/null || true)"
    if [[ -n "${RELEASE_DIR:-}" && -d "$RELEASE_DIR" && "$RELEASE_DIR" == "$APP_ROOT"/releases/* && "$RELEASE_DIR" != "$current_release" ]]; then
      rm -rf -- "$RELEASE_DIR"
      echo "Removed failed, inactive release directory: $RELEASE_DIR"
    fi
    echo
    echo "Deployment incomplete (exit code $code). Log: $LOG_FILE"
    echo "Check status with: systemctl status yeluoh-website nginx"
  fi
}
trap report_failure EXIT

require_debian() {
  [[ -r /etc/os-release ]] || die "Cannot identify Linux distribution."
  # shellcheck disable=SC1091
  . /etc/os-release
  [[ "${ID:-}" == "ubuntu" || "${ID:-}" == "debian" ]] || die "Only Ubuntu/Debian is supported. Detected ${PRETTY_NAME:-unknown system}."
  command -v apt-get >/dev/null 2>&1 || die "apt-get not found."
}

install_system_packages() {
  log "Installing system dependencies (Nginx, Certbot, Git, curl, build tools)"
  export DEBIAN_FRONTEND=noninteractive
  apt-get update
  apt-get install -y ca-certificates curl git nginx certbot python3-certbot-nginx build-essential openssl util-linux
  systemctl enable --now nginx
}

ensure_build_memory() {
  local memory_mb swap_mb target_swap_mb required_mb free_disk_mb swap_file
  memory_mb="$(awk '/MemTotal/ { print int($2 / 1024) }' /proc/meminfo)"
  swap_mb="$(awk '/SwapTotal/ { print int($2 / 1024) }' /proc/meminfo)"
  target_swap_mb=2048
  swap_file="/swapfile-yeluoh-deploy"

  log "Build memory: RAM ${memory_mb} MB, swap ${swap_mb} MB"
  if (( memory_mb >= 4096 || swap_mb >= target_swap_mb )); then
    return
  fi

  required_mb=$((target_swap_mb - swap_mb))
  if [[ -e "$swap_file" ]]; then
    [[ "$(blkid -p -s TYPE -o value "$swap_file" 2>/dev/null || true)" == "swap" ]] || die "$swap_file exists but is not a valid swap file. Check it and retry."
  else
    free_disk_mb="$(df -Pm / | awk 'NR == 2 { print $4 }')"
    (( free_disk_mb >= required_mb + 512 )) || die "Insufficient disk space to safely create ${required_mb} MB of swap. Free disk space or add RAM."

    log "Configuring ${required_mb} MB of persistent swap to reduce the risk of out-of-memory termination during installation and builds"
    if ! fallocate -l "${required_mb}M" "$swap_file"; then
      dd if=/dev/zero of="$swap_file" bs=1M count="$required_mb" conv=fsync status=progress
    fi
    chmod 600 "$swap_file"
    mkswap "$swap_file" >/dev/null
  fi

  if ! awk -v path="$swap_file" 'NR > 1 && $1 == path { found = 1 } END { exit !found }' /proc/swaps; then
    swapon "$swap_file"
  fi
  if ! grep -qE '^[[:space:]]*/swapfile-yeluoh-deploy[[:space:]]' /etc/fstab; then
    printf '%s none swap sw 0 0\n' "$swap_file" >> /etc/fstab
  fi

  swap_mb="$(awk '/SwapTotal/ { print int($2 / 1024) }' /proc/meminfo)"
  log "Swap ready: ${swap_mb} MB"
}

read_domain_settings() {
  mkdir -p "$CONFIG_DIR"
  chmod 750 "$CONFIG_DIR"

  if [[ -s "$DOMAIN_FILE" ]]; then
    DOMAIN="$(<"$DOMAIN_FILE")"
  else
    read -r -p "Enter the domain name (e.g. example.com): " DOMAIN
    [[ "$DOMAIN" =~ ^([A-Za-z0-9]([A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63}$ ]] || die "Invalid domain name."
    printf '%s\n' "$DOMAIN" > "$DOMAIN_FILE"
    chmod 640 "$DOMAIN_FILE"
  fi

  if [[ -n "${LETSENCRYPT_EMAIL:-}" ]]; then
    CERT_EMAIL="$LETSENCRYPT_EMAIL"
  elif [[ -s "$EMAIL_FILE" ]]; then
    CERT_EMAIL="$(<"$EMAIL_FILE")"
  else
    read -r -p "Enter the email address for certificate notices: " CERT_EMAIL
  fi
  [[ "$CERT_EMAIL" =~ ^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$ ]] || die "Invalid email address."
  printf '%s\n' "$CERT_EMAIL" > "$EMAIL_FILE"
  chmod 640 "$EMAIL_FILE"
}

detect_existing_deployment() {
  IS_UPDATE=0
  if [[ -L "$APP_ROOT/current" && -d "$APP_ROOT/current" && -s "$DOMAIN_FILE" ]]; then
    IS_UPDATE=1
    log "Existing deployment detected. Updating from GitHub with the saved domain."
  fi
}

prepare_ssh_access() {
  if [[ "$REPO_URL" != git@github.com:* && "$REPO_URL" != ssh://git@github.com/* ]]; then
    return
  fi

  install -d -m 700 /root/.ssh
  if [[ ! -f /root/.ssh/id_ed25519 ]]; then
    ssh-keygen -q -t ed25519 -N '' -f /root/.ssh/id_ed25519 -C "yeluoh-deploy@$(hostname)"
  elif [[ ! -f /root/.ssh/id_ed25519.pub ]]; then
    ssh-keygen -y -f /root/.ssh/id_ed25519 > /root/.ssh/id_ed25519.pub
  fi
  chmod 600 /root/.ssh/id_ed25519
  chmod 644 /root/.ssh/id_ed25519.pub

  export GIT_SSH_COMMAND="ssh -o BatchMode=yes -o StrictHostKeyChecking=accept-new"
  if ! git ls-remote "$REPO_URL" HEAD >/dev/null 2>&1; then
    log "Cannot read GitHub repository: $REPO_URL"
    echo "For a private repository, add the public key below to Settings > Deploy keys with read access, then rerun this script:"
    cat /root/.ssh/id_ed25519.pub
    die "GitHub access is not configured. Deployment has not started."
  fi
}

install_node_and_pnpm() {
  local installed_major=""
  if [[ -x /usr/bin/node ]]; then
    installed_major="$(/usr/bin/node -p 'process.versions.node.split(".")[0]')"
  fi

  if [[ "$installed_major" != "$NODE_MAJOR" ]]; then
    log "Installing Node.js ${NODE_MAJOR}.x"
    curl -fsSL "https://deb.nodesource.com/setup_${NODE_MAJOR}.x" -o /tmp/nodesource-setup.sh
    bash /tmp/nodesource-setup.sh
    apt-get install -y nodejs
  fi

  local current_pnpm=""
  if command -v pnpm >/dev/null 2>&1; then
    current_pnpm="$(pnpm --version 2>/dev/null || true)"
  fi
  if [[ "$current_pnpm" != "$PNPM_VERSION" ]]; then
    log "Installing pnpm ${PNPM_VERSION}"
    npm install --global "pnpm@${PNPM_VERSION}"
  fi
  [[ "$(/usr/bin/node -p 'process.versions.node.split(".")[0]')" == "$NODE_MAJOR" ]] || die "Node.js major version mismatch."
}

make_service_user() {
  if ! id -u "$APP_USER" >/dev/null 2>&1; then
    useradd --system --create-home --home-dir "/var/lib/${APP_USER}" --shell /usr/sbin/nologin "$APP_USER"
  fi
  install -d -o "$APP_USER" -g "$APP_USER" -m 755 "$APP_ROOT/releases"
}

fetch_release() {
  local release_stamp release_dir
  release_stamp="$(date -u '+%Y%m%d%H%M%S')-$$"
  release_dir="$APP_ROOT/releases/$release_stamp"

  log "Cloning branch ${DEPLOY_BRANCH} from GitHub"
  export GIT_TERMINAL_PROMPT=0
  [[ ! -e "$release_dir" ]] || die "Release directory already exists: $release_dir"
  RELEASE_DIR="$release_dir"
  if ! git clone --depth 1 --branch "$DEPLOY_BRANCH" "$REPO_URL" "$release_dir"; then
    die "GitHub clone failed. Check the repository, branch name, and SSH deploy key or read credentials."
  fi
  chown -R "$APP_USER:$APP_USER" "$release_dir"

  log "Installing dependencies and building the production release"
  runuser -u "$APP_USER" -- env HOME="/var/lib/${APP_USER}" NODE_OPTIONS="--max-old-space-size=1024" PATH="/usr/local/bin:/usr/bin:/bin" pnpm --dir "$release_dir" install --frozen-lockfile --network-concurrency=4 --child-concurrency=1
  runuser -u "$APP_USER" -- env HOME="/var/lib/${APP_USER}" NEXT_PUBLIC_SITE_URL="https://${DOMAIN}" DEPLOY_LOW_MEMORY=1 NODE_OPTIONS="--max-old-space-size=1536" PATH="/usr/local/bin:/usr/bin:/bin" pnpm --dir "$release_dir" build
}

write_systemd_service() {
  cat > "$SERVICE_FILE" <<EOF
[Unit]
Description=YELUOH TRADING Next.js website
After=network.target

[Service]
Type=simple
User=$APP_USER
Group=$APP_USER
WorkingDirectory=$APP_ROOT/current
Environment=NODE_ENV=production
Environment=PORT=$APP_PORT
Environment=HOSTNAME=127.0.0.1
Environment=NEXT_PUBLIC_SITE_URL=https://$DOMAIN
Environment=DEPLOY_LOW_MEMORY=1
ExecStart=$APP_ROOT/current/node_modules/.bin/next start --hostname 127.0.0.1 --port $APP_PORT
Restart=always
RestartSec=5
KillSignal=SIGTERM
TimeoutStopSec=30
NoNewPrivileges=true
PrivateTmp=true

[Install]
WantedBy=multi-user.target
EOF
  chmod 644 "$SERVICE_FILE"
  systemctl daemon-reload
  systemctl enable yeluoh-website
}

write_nginx_http_config() {
  cat > "$NGINX_SITE" <<EOF
server {
    listen 80;
    listen [::]:80;
    server_name $DOMAIN;
    client_max_body_size 20m;

    location / {
        proxy_pass http://127.0.0.1:$APP_PORT;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_read_timeout 60s;
    }
}
EOF
  ln -sfn "$NGINX_SITE" /etc/nginx/sites-enabled/yeluoh-website-main
  nginx -t
  systemctl reload nginx
}

write_nginx_tls_config() {
  cat > "$NGINX_SITE" <<EOF
server {
    listen 80;
    listen [::]:80;
    server_name $DOMAIN;
    return 301 https://\$host\$request_uri;
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name $DOMAIN;
    client_max_body_size 20m;

    ssl_certificate /etc/letsencrypt/live/$DOMAIN/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/$DOMAIN/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;

    location / {
        proxy_pass http://127.0.0.1:$APP_PORT;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_read_timeout 60s;
    }
}
EOF
  nginx -t
  systemctl reload nginx
}

configure_certificate() {
  local cert_file="/etc/letsencrypt/live/${DOMAIN}/fullchain.pem"
  if [[ ! -s "$cert_file" ]]; then
    log "Requesting a Let's Encrypt certificate for ${DOMAIN}"
    write_nginx_http_config
    certbot certonly --nginx --non-interactive --agree-tos --email "$CERT_EMAIL" -d "$DOMAIN"
  fi

  [[ -s "$cert_file" ]] || die "Certificate was not created. Check that DNS points to this host and TCP ports 80/443 are publicly accessible."
  write_nginx_tls_config

  install -d -m 755 /etc/letsencrypt/renewal-hooks/deploy
  cat > /etc/letsencrypt/renewal-hooks/deploy/20-yeluoh-reload-nginx <<'EOF'
#!/usr/bin/env sh
systemctl reload nginx
EOF
  chmod 755 /etc/letsencrypt/renewal-hooks/deploy/20-yeluoh-reload-nginx
  systemctl enable --now certbot.timer
}

activate_release() {
  local previous_target=""
  if [[ -L "$APP_ROOT/current" ]]; then
    previous_target="$(readlink -f "$APP_ROOT/current")"
  fi

  ln -sfn "$RELEASE_DIR" "$APP_ROOT/current.new"
  mv -Tf "$APP_ROOT/current.new" "$APP_ROOT/current"

  write_systemd_service
  if ! systemctl restart yeluoh-website; then
    rollback_release "$previous_target"
    die "Application service failed to start. Rollback was attempted."
  fi

  local healthy=0
  for _ in $(seq 1 20); do
    if curl --connect-timeout 2 --max-time 5 -fsS "http://127.0.0.1:${APP_PORT}/" -o /dev/null; then
      healthy=1
      break
    fi
    sleep 2
  done
  if [[ "$healthy" -ne 1 ]]; then
    rollback_release "$previous_target"
    die "Application health check failed. Rollback was attempted."
  fi

  # Keep the previous release available for rollback, but discard its build cache.
  if [[ "$IS_UPDATE" -eq 1 && -n "$previous_target" && "$previous_target" == "$APP_ROOT"/releases/* && "$previous_target" != "$RELEASE_DIR" ]]; then
    if [[ -d "$previous_target/.next/cache" ]]; then
      log "Removing the previous release's Next.js build cache"
      rm -rf -- "$previous_target/.next/cache"
    fi
  fi
}

rollback_release() {
  local target="$1"
  if [[ -n "$target" && -d "$target" ]]; then
    ln -sfn "$target" "$APP_ROOT/current.new"
    mv -Tf "$APP_ROOT/current.new" "$APP_ROOT/current"
    systemctl restart yeluoh-website || true
  else
    systemctl stop yeluoh-website || true
  fi
}

prune_releases() {
  mapfile -t releases < <(find "$APP_ROOT/releases" -mindepth 1 -maxdepth 1 -type d -printf '%f\n' | sort -r)
  local index
  for ((index=3; index<${#releases[@]}; index++)); do
    rm -rf -- "$APP_ROOT/releases/${releases[$index]}"
  done
}

main() {
  require_debian
  [[ "$APP_ROOT" == /* && "$APP_ROOT" != "/" && "$APP_ROOT" != "/var" && "$APP_ROOT" != "/var/www" && "$APP_ROOT" != *".."* && "$APP_ROOT" != *[[:space:]]* ]] || die "APP_DIR must be a safe absolute path without spaces or .. ."
  [[ "$APP_USER" =~ ^[a-z_][a-z0-9_-]{0,30}$ ]] || die "Invalid APP_USER format."
  [[ "$APP_PORT" =~ ^[0-9]{1,5}$ ]] && (( APP_PORT >= 1 && APP_PORT <= 65535 )) || die "APP_PORT must be between 1 and 65535."
  [[ "$DEPLOY_BRANCH" =~ ^[A-Za-z0-9][A-Za-z0-9._/-]*$ && "$DEPLOY_BRANCH" != *".."* && "$DEPLOY_BRANCH" != */ ]] || die "Invalid DEPLOY_BRANCH format."
  show_status
  detect_existing_deployment
  read_domain_settings
  install_system_packages
  ensure_build_memory
  prepare_ssh_access
  install_node_and_pnpm
  make_service_user
  fetch_release
  activate_release
  if [[ "$IS_UPDATE" -eq 1 && -s "/etc/letsencrypt/live/${DOMAIN}/fullchain.pem" && -s "/etc/letsencrypt/live/${DOMAIN}/privkey.pem" ]]; then
    log "Keeping the existing domain, TLS certificate, and Nginx configuration"
  else
    configure_certificate
  fi

  if command -v ufw >/dev/null 2>&1 && ufw status 2>/dev/null | grep -q 'Status: active'; then
    ufw allow 'Nginx Full' >/dev/null
  fi

  prune_releases
  log "Deployment complete"
  show_status
  printf '\nWebsite: https://%s\n' "$DOMAIN"
  printf 'Deployment log: %s\n' "$LOG_FILE"
}

main "$@"
