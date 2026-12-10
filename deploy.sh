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
  echo "请使用 root 权限运行：sudo bash deploy.sh" >&2
  exit 1
fi

mkdir -p "$(dirname "$LOG_FILE")"
touch "$LOG_FILE"
chmod 640 "$LOG_FILE"
exec > >(tee -a "$LOG_FILE") 2>&1

log() { printf '\n[%s] %s\n' "$(date '+%F %T')" "$*"; }
die() { log "错误：$*"; exit 1; }

show_status() {
  log "当前运行状态"
  for unit in yeluoh-website nginx; do
    if systemctl is-active --quiet "$unit"; then
      printf '  %-18s 运行中\n' "$unit"
    else
      printf '  %-18s 未运行\n' "$unit"
    fi
  done

  if [[ -L "$APP_ROOT/current" ]]; then
    printf '  当前发布版本      %s\n' "$(readlink -f "$APP_ROOT/current")"
  else
    echo "  当前发布版本      尚未部署"
  fi

  if [[ -f "$DOMAIN_FILE" ]]; then
    local saved_domain
    saved_domain="$(<"$DOMAIN_FILE")"
    printf '  绑定域名          %s\n' "$saved_domain"
    if command -v curl >/dev/null 2>&1 && curl --connect-timeout 2 --max-time 5 -fsS "http://127.0.0.1:${APP_PORT}/" -o /dev/null; then
      echo "  应用健康检查      正常（localhost:${APP_PORT}）"
    else
      echo "  应用健康检查      失败或尚未启动"
    fi
    if [[ -f "/etc/letsencrypt/live/${saved_domain}/fullchain.pem" ]] && command -v openssl >/dev/null 2>&1; then
      printf '  TLS 证书到期      %s\n' "$(openssl x509 -enddate -noout -in "/etc/letsencrypt/live/${saved_domain}/fullchain.pem" | cut -d= -f2-)"
    else
      echo "  TLS 证书          尚未签发"
    fi
  else
    echo "  绑定域名          首次部署时输入"
  fi
}

report_failure() {
  local code=$?
  if [[ "$code" -ne 0 ]]; then
    local current_release=""
    current_release="$(readlink -f "$APP_ROOT/current" 2>/dev/null || true)"
    if [[ -n "${RELEASE_DIR:-}" && -d "$RELEASE_DIR" && "$RELEASE_DIR" == "$APP_ROOT"/releases/* && "$RELEASE_DIR" != "$current_release" ]]; then
      rm -rf -- "$RELEASE_DIR"
      echo "已清理未激活的失败发布目录：$RELEASE_DIR"
    fi
    echo
    echo "部署未完成（退出码 $code）。日志：$LOG_FILE"
    echo "可用命令检查状态：systemctl status yeluoh-website nginx"
  fi
}
trap report_failure EXIT

require_debian() {
  [[ -r /etc/os-release ]] || die "无法识别 Linux 发行版。"
  # shellcheck disable=SC1091
  . /etc/os-release
  [[ "${ID:-}" == "ubuntu" || "${ID:-}" == "debian" ]] || die "当前脚本只支持 Ubuntu/Debian，检测到 ${PRETTY_NAME:-未知系统}。"
  command -v apt-get >/dev/null 2>&1 || die "找不到 apt-get。"
}

install_system_packages() {
  log "安装系统依赖（Nginx、Certbot、Git、curl、编译工具）"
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

  log "构建内存：RAM ${memory_mb} MB，swap ${swap_mb} MB"
  if (( memory_mb >= 4096 || swap_mb >= target_swap_mb )); then
    return
  fi

  required_mb=$((target_swap_mb - swap_mb))
  if [[ -e "$swap_file" ]]; then
    [[ "$(blkid -p -s TYPE -o value "$swap_file" 2>/dev/null || true)" == "swap" ]] || die "$swap_file 已存在但不是有效 swap 文件，请检查后重试。"
  else
    free_disk_mb="$(df -Pm / | awk 'NR == 2 { print $4 }')"
    (( free_disk_mb >= required_mb + 512 )) || die "剩余磁盘空间不足，无法安全创建 ${required_mb} MB swap；请先释放磁盘空间或增加服务器内存。"

    log "低内存主机将配置 ${required_mb} MB 持久 swap，减少安装/构建被 OOM 终止的风险"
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
  log "swap 已就绪：${swap_mb} MB"
}

read_domain_settings() {
  mkdir -p "$CONFIG_DIR"
  chmod 750 "$CONFIG_DIR"

  if [[ -s "$DOMAIN_FILE" ]]; then
    DOMAIN="$(<"$DOMAIN_FILE")"
  else
    read -r -p "请输入绑定域名（例如 example.com）：" DOMAIN
    [[ "$DOMAIN" =~ ^([A-Za-z0-9]([A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63}$ ]] || die "域名格式无效。"
    printf '%s\n' "$DOMAIN" > "$DOMAIN_FILE"
    chmod 640 "$DOMAIN_FILE"
  fi

  if [[ -n "${LETSENCRYPT_EMAIL:-}" ]]; then
    CERT_EMAIL="$LETSENCRYPT_EMAIL"
  elif [[ -s "$EMAIL_FILE" ]]; then
    CERT_EMAIL="$(<"$EMAIL_FILE")"
  else
    read -r -p "请输入证书到期通知邮箱：" CERT_EMAIL
  fi
  [[ "$CERT_EMAIL" =~ ^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$ ]] || die "邮箱格式无效。"
  printf '%s\n' "$CERT_EMAIL" > "$EMAIL_FILE"
  chmod 640 "$EMAIL_FILE"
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
    log "GitHub 仓库暂时无法读取：$REPO_URL"
    echo "如果这是私有仓库，请先在 GitHub 创建仓库，然后将下方公钥添加到仓库 Settings → Deploy keys（只读），再重新运行脚本："
    cat /root/.ssh/id_ed25519.pub
    die "GitHub 访问未配置，尚未开始部署。"
  fi
}

install_node_and_pnpm() {
  local installed_major=""
  if [[ -x /usr/bin/node ]]; then
    installed_major="$(/usr/bin/node -p 'process.versions.node.split(".")[0]')"
  fi

  if [[ "$installed_major" != "$NODE_MAJOR" ]]; then
    log "安装 Node.js ${NODE_MAJOR}.x"
    curl -fsSL "https://deb.nodesource.com/setup_${NODE_MAJOR}.x" -o /tmp/nodesource-setup.sh
    bash /tmp/nodesource-setup.sh
    apt-get install -y nodejs
  fi

  local current_pnpm=""
  if command -v pnpm >/dev/null 2>&1; then
    current_pnpm="$(pnpm --version 2>/dev/null || true)"
  fi
  if [[ "$current_pnpm" != "$PNPM_VERSION" ]]; then
    log "安装 pnpm ${PNPM_VERSION}"
    npm install --global "pnpm@${PNPM_VERSION}"
  fi
  [[ "$(/usr/bin/node -p 'process.versions.node.split(".")[0]')" == "$NODE_MAJOR" ]] || die "Node.js 主版本不匹配。"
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

  log "从 GitHub 拉取 ${DEPLOY_BRANCH} 分支"
  export GIT_TERMINAL_PROMPT=0
  [[ ! -e "$release_dir" ]] || die "发布目录已存在：$release_dir"
  RELEASE_DIR="$release_dir"
  if ! git clone --depth 1 --branch "$DEPLOY_BRANCH" "$REPO_URL" "$release_dir"; then
    die "GitHub 拉取失败。请确认仓库存在、分支名正确，并已配置 SSH Deploy Key 或仓库读取凭据。"
  fi
  chown -R "$APP_USER:$APP_USER" "$release_dir"

  log "安装项目依赖并构建生产版本"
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
    log "为 ${DOMAIN} 申请 Let's Encrypt 证书"
    write_nginx_http_config
    certbot certonly --nginx --non-interactive --agree-tos --email "$CERT_EMAIL" -d "$DOMAIN"
  fi

  [[ -s "$cert_file" ]] || die "证书未生成。请确认域名 DNS 已指向本机且 TCP 80/443 可从公网访问。"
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
    die "应用服务启动失败，已尝试回滚。"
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
    die "应用健康检查未通过，已尝试回滚。"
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
  [[ "$APP_ROOT" == /* && "$APP_ROOT" != "/" && "$APP_ROOT" != "/var" && "$APP_ROOT" != "/var/www" && "$APP_ROOT" != *".."* && "$APP_ROOT" != *[[:space:]]* ]] || die "APP_DIR 必须是安全的绝对路径，且不能包含空格或 ..。"
  [[ "$APP_USER" =~ ^[a-z_][a-z0-9_-]{0,30}$ ]] || die "APP_USER 格式无效。"
  [[ "$APP_PORT" =~ ^[0-9]{1,5}$ ]] && (( APP_PORT >= 1 && APP_PORT <= 65535 )) || die "APP_PORT 必须是 1 到 65535 之间的端口。"
  [[ "$DEPLOY_BRANCH" =~ ^[A-Za-z0-9][A-Za-z0-9._/-]*$ && "$DEPLOY_BRANCH" != *".."* && "$DEPLOY_BRANCH" != */ ]] || die "DEPLOY_BRANCH 格式无效。"
  show_status
  read_domain_settings
  install_system_packages
  ensure_build_memory
  prepare_ssh_access
  install_node_and_pnpm
  make_service_user
  fetch_release
  activate_release
  configure_certificate

  if command -v ufw >/dev/null 2>&1 && ufw status 2>/dev/null | grep -q 'Status: active'; then
    ufw allow 'Nginx Full' >/dev/null
  fi

  prune_releases
  log "部署完成"
  show_status
  printf '\n网站地址：https://%s\n' "$DOMAIN"
  printf '部署日志：%s\n' "$LOG_FILE"
}

main "$@"
