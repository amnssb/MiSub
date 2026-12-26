# MiSub-CF 非 Cloudflare 防封回源穿透网关 (`relay-server`)

零第三方依赖的独立订阅抓取穿透服务，专为 **MiSub-CF「全局 / 单订阅 403 智能回退 Fetch Relay」** 提供非 Cloudflare（脱离 `AS13335` IP 段与 `CF-Worker` 请求头特征）的纯净出口，解决严苛机场防火墙屏蔽 Cloudflare Workers / Pages 回源的问题。

## 核心安全与特性

- **零代理特征出口**：仅向上游发送纯净客户端 `User-Agent`（优先 `?ua=` > 入站非 `Cloudflare-Workers` 的 `User-Agent` > 默认 `clash.meta/v1.19.10`），彻底剥离 `cf-*`、`x-forwarded-*` 等代理头。
- **常量时间 Token 鉴权**：设置 `RELAY_TOKEN` 后，支持 `?token=`、`?key=` 或请求头 `x-relay-token` 校验（基于 SHA-256 + `crypto.timingSafeEqual` 防时序攻击）。
- **逐跳重定向严格 SSRF 防护**：仅允许 `http:` / `https:`，拦截 `localhost`、`*.local`、`*.internal`、全量 IPv4/IPv6 私网与保留段（含 `169.254.169.254` 云元数据及 IPv4-mapped IPv6）、DNS 重绑定，并手动限制最多 **5 次重定向**且对**每一跳**执行完整 SSRF 校验。
- **6 大核心订阅响应头完整透传**：原样透传 `subscription-userinfo`、`profile-update-interval`、`profile-title`、`profile-web-page-url`、`content-disposition`、`content-type`，默认强制 `Cache-Control: private, no-store`。

---

## 部署方式 A：Vercel 一键免费部署（推荐）

1. 登录 [Vercel](https://vercel.com/) -> **Add New... -> Project**，导入你的 MiSub-CF GitHub 仓库。
2. 将 **Root Directory** 修改为 `relay-server`。
3. 在 **Environment Variables** 中添加：
   - `RELAY_TOKEN`：一串高强度随机密钥（例如 32 位随机字符）。
4. 点击 **Deploy** 完成部署。
5. 在 MiSub-CF 后台 **「设置 -> 服务设置 -> CF 防封回源穿透网关」** 中填入：
   - **网关地址**：`https://你的项目域名.vercel.app/api/fetch?url=`
   - **网关 Token**：上方配置的 `RELAY_TOKEN`

---

## 部署方式 B：Node.js 18+ / VPS / Docker 独立运行

### 直接运行（Node.js 18+）

```bash
cd relay-server
RELAY_TOKEN="your-strong-secret" PORT=8788 npm start
```

### Docker 一行启动

```bash
docker run -d --name misub-relay --restart unless-stopped \
  -p 8788:8788 \
  -e RELAY_TOKEN="your-strong-secret" \
  -v "$(pwd)/relay-server:/app:ro" -w /app \
  node:20-alpine node server.mjs
```

---

## 接口说明

| 路径 | 说明 |
| :--- | :--- |
| `GET /health` | 健康检查，返回 `200` JSON |
| `GET /api/fetch?url=<URL>&ua=<UA>&token=<TOKEN>` | 代理抓取目标订阅（`server.mjs` 同时兼容根路径 `/?url=`）；也可用请求头 `x-relay-token` 传密钥 |

### 环境变量

| 变量名 | 必填 | 默认值 | 说明 |
| :--- | :---: | :---: | :--- |
| `RELAY_TOKEN` | 强烈建议 | 空（不鉴权） | 穿透网关访问密钥 |
| `PORT` | 否 | `8788` | `server.mjs` 监听端口 |
| `RELAY_TIMEOUT_MS` | 否 | `18000` | 上游抓取总超时（毫秒，范围 `1000`~`60000`） |
