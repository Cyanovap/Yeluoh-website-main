# YELUOH TRADING 网站

YELUOH TRADING 的多语言交易教育与服务网站，使用 Next.js App Router、React、TypeScript、Tailwind CSS 和 `next-intl` 构建。页面包含首页、课程与服务选择、账户服务介绍及 ICT/SMC 教程。

## 技术环境

- Node.js 24（版本记录在 `.nvmrc`）
- pnpm 11.6.0（由 `package.json` 的 `packageManager` 固定）
- Next.js 16 + React 19
- 路由语言：英文、繁体中文（`/zh-TW`）、简体中文（`/zh-CN`）

## 本地开发

```bash
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

开发服务器默认地址为 <http://localhost:3000>。

## 生产构建

```bash
pnpm install --frozen-lockfile
pnpm build
pnpm start
```

项目由 Next.js Node 服务提供页面和路由，生产环境不要用静态文件服务器直接托管 `out/`。

## 部署到 Linux 主机

根目录的 [`deploy.sh`](./deploy.sh) 面向 Ubuntu/Debian 主机，不使用 Docker。脚本会显示当前站点状态，拉取 GitHub 指定分支、安装 Node.js/pnpm 与 Nginx/Certbot、执行生产构建、用 systemd 启动 Next.js，并配置 Nginx HTTPS 反向代理。

内存少于 4 GB 的主机上，脚本会在磁盘空间足够时自动准备持久 swap，并限制依赖安装及 Next.js 构建并发，避免内存不足导致部署被系统终止。

首次运行会询问域名和 Let's Encrypt 联系邮箱。证书由 Certbot systemd timer 自动续期；再次运行脚本时会先显示当前状态，再部署最新代码。

### 部署前提

1. 项目仓库为 <https://github.com/Cyanovap/Yeluoh-website-main>，默认分支为 `main`。也可通过 `REPO_URL` 和 `DEPLOY_BRANCH` 环境变量覆盖。
2. 当前仓库为公开仓库，脚本默认使用 HTTPS 拉取。如果改为私有仓库，可将 `REPO_URL` 设为 `git@github.com:Cyanovap/Yeluoh-website-main.git`；首次运行会在缺少密钥时生成 SSH 部署密钥并显示公钥，将其加入 GitHub 仓库的 **Settings → Deploy keys** 后重新运行。
3. 域名的 DNS A/AAAA 记录已指向服务器，云防火墙及主机防火墙允许 TCP 80 和 443。
4. 服务器使用 Ubuntu 或 Debian，运行脚本的用户有 root/sudo 权限。

将 `deploy.sh` 放到服务器后执行：

```bash
sudo bash deploy.sh
```

后续更新仍执行同一命令。脚本从 GitHub 拉取并构建新版本，健康检查通过后清理上一版本的 Next.js 构建缓存，保留已保存的域名和证书。可设置 `APP_DIR`、`REPO_URL`、`DEPLOY_BRANCH` 和 `LETSENCRYPT_EMAIL` 覆盖相应默认值。应用目录默认为 `/var/www/yeluoh-website-main`，日志位于 `/var/log/yeluoh-deploy.log`。

## 项目文件

- `src/app/[locale]/`：多语言页面与路由
- `src/components/`：页面布局、业务组件和 UI 组件
- `messages/`：英文、繁体中文和简体中文文案
- `content/tutorial/`：教程 Markdown 内容
- `public/`：图片、视频等静态资源
- `.github/workflows/ci.yml`：类型检查、lint、格式检查和生产构建

## 发布前注意

- `.pnpm-store/`、依赖目录、构建产物和 `.env*` 已列入 Git 忽略规则。
- 仓库创建并推送后，确认 GitHub Actions 的四项 CI 任务通过，再首次部署。
- 当前 `LICENSE` 保留了原有的 `ronload` 版权行；如需改成其他权利人，应先确认项目授权与原许可要求。
