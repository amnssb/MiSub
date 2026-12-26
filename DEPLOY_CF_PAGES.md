# MiSub-CF 强力魔改版 · Cloudflare Pages + GitHub 自动构建保姆级部署手册（方案 3B）

本指南面向 **方案 3B：GitHub 仓库连接 Cloudflare Pages 自动构建 + 自有域名接入 Cloudflare CDN**，所有关键参数、SQL 初始化、WAF 防误杀表达式均可**一键复制粘贴**执行，零命令行门槛即可完成生产级高可用部署。

---

## ✨ 魔改增强特性速览

1. **三级防封回源引擎（告别机场屏蔽 CF 回源）**
   - **L1 直连客户端 UA 自愈轮换**：遇到上游拒绝或异常响应时，自动在主流代理客户端 UA 池间无感轮换重试；
   - **L2 403 / 空节点智能回退 Fetch Relay**：当直连命中 `403`、`429` 或被返回 0 节点的假响应时，自动无缝切换至全局或单订阅专属的穿透网关；
   - **L3 配套零依赖 `relay-server/` 穿透网关**：彻底剥离 Cloudflare `AS13335` 出口 IP 与 `CF-Worker` 请求头特征，内置常量时间 Token 鉴权、逐跳重定向 SSRF 防护与 6 大订阅响应头无损透传，支持一键免费部署至 Vercel 或任意 Node 18+ / Docker 容器。
2. **3 套内置零泄密旗舰分流模板（全平台开箱即用）**
   - **`强力魔改·全能旗舰 Pro`**（模板 ID：`clash_misub_flagship_pro`）：精细化国内外分流、流媒体 / AI / 通讯全场景策略组 + 严格 DNS 防泄漏（Fake-IP / DoH 远端解析，杜绝国内 DNS 抢答泄密）；
   - **`强力魔改·专线极速低延迟`**：面向游戏、IEPL/IPLC 专线用户的极简低开销自动测速优选方案；
   - **`强力魔改·AI 与研发生产力专版`**：针对 OpenAI / Claude / Gemini / Cursor / GitHub / Docker / HuggingFace 等 AI 与研发流量独立分组与高可用故障转移；
   - 原生支持 **Clash Mihomo、Sing-box 1.14+、Surge、Loon、Quantumult X** 等主流客户端一键输出。
3. **多机场 `Subscription-Userinfo` 4 种流量合成策略 + URL 动态覆盖**
   - 聚合多个机场时支持 4 种流量头输出策略：**① 累加汇总**（多机场已用/总流量自动求和，到期时间智能合并）、**② 仅首个主机场（`primary`）**、**③ 虚拟无限流量**、**④ 隐藏流量头**；
   - 支持在客户端订阅链接末尾直接附加 **URL 动态覆盖参数**，无需修改后台即可按设备定制输出：
     - 动态指定旗舰模板：`?tpl=clash_misub_flagship_pro`
     - 动态指定流量展示策略：`?userinfo=primary`（可组合使用，如 `?clash&tpl=clash_misub_flagship_pro&userinfo=primary`）。
4. **Cloudflare CDN 边缘防串号安全加固**
   - 所有订阅分发与敏感 API 响应均强制携带 `Cache-Control: private, no-store` 等防缓存响应头，在享受自定义域名 **CF CDN 全球 Anycast 接入加速与抗 DDoS** 的同时，彻底杜绝边缘缓存串号与订阅泄露。

---

## Step 1：在 Cloudflare 创建 KV 命名空间与 D1 数据库

将代码推送到你自己的 GitHub 仓库（强烈建议使用 **Private 私有仓库**）后，先登录 [Cloudflare Dashboard](https://dash.cloudflare.com/) 准备好存储实例：

### 1.1 创建 KV 命名空间
1. 左侧菜单进入 **`Storage & Databases`（存储和数据库） -> `KV`**。
2. 点击右上角 **`Create`（创建命名空间）**。
3. Namespace Name（名称）输入 **`misub-kv`**，点击 **`Add`** 完成创建。

### 1.2 创建 D1 数据库并执行 `schema.sql` 初始化建表
1. 左侧菜单进入 **`Storage & Databases`（存储和数据库） -> `D1 SQL Database`**。
2. 点击右上角 **`Create Database`（创建数据库）**，名称输入 **`misub`**，点击 **`Create`**。
3. 进入刚创建的 `misub` 数据库详情页，切换到顶部的 **`Console`（控制台）** 标签页。
4. 打开本项目根目录下的 **`schema.sql`** 文件，**全选并复制里面的全部 SQL 语句**，粘贴到 Cloudflare D1 的 Console 输入框中，点击 **`Execute`（执行）**。
5. 看到下方提示执行成功（已创建 `subscriptions`、`profiles`、`settings`、`subscription_node_snapshots`、`subscription_node_snapshot_chunks` 等表及索引），即完成数据库初始化。

---

## Step 2：Cloudflare Pages 连接 GitHub 自动构建

1. 在 Cloudflare Dashboard 左侧菜单进入 **`Workers & Pages`**。
2. 点击右上角 **`Create`（创建）**，切换到顶部的 **`Pages`** 标签页，点击 **`Connect to Git`（连接到 Git）**。
3. 授权你的 GitHub 账号并选中本仓库，点击 **`Begin setup`**。
4. 在 **Set up builds and deployments（构建与部署设置）** 页面按以下参数填写：

| 配置项 | 填写内容 |
| :--- | :--- |
| **Project name（项目名称）** | 自定义（例如 `misub-cf`） |
| **Production branch（生产分支）** | `main`（或你的主分支名） |
| **Framework preset（框架预设）** | `Vue` |
| **Build command（构建命令）** | `npm run build` |
| **Build output directory（构建输出目录）** | `dist` |

5. 点击 **`Save and Deploy`（保存并部署）**，等待约 1 分钟完成首次自动构建。
   > 💡 提示：首次部署尚未绑定 KV / D1 和密码，请不要急着登录，直接进入下一步绑定并重试部署即可。

---

## Step 3：绑定存储、配置密码环境变量并重部署生效

进入你的 Cloudflare Pages 项目控制台，切换到顶部的 **`Settings`（设置）** 标签页：

### 3.1 绑定 KV 与 D1（变量名必须一字不差）
在 `Settings` -> **`Bindings`（绑定）**（旧版界面位于 **`Settings -> Functions`** 下方的 `KV namespace bindings` 与 `D1 database bindings`）：

1. **绑定 KV**：点击 `Add` -> 选择 **`KV namespace`**：
   - **Variable name（变量名）**：严格填写 **`MISUB_KV`**
   - **KV namespace**：选择 Step 1 创建的 **`misub-kv`**
2. **绑定 D1**：点击 `Add` -> 选择 **`D1 database`**：
   - **Variable name（变量名）**：严格填写 **`MISUB_DB`**
   - **D1 database**：选择 Step 1 创建的 **`misub`**

> 📌 若界面区分 `Production`（生产）和 `Preview`（预览）环境，建议为两个环境都添加上述两个绑定。

### 3.2 配置安全环境变量
在 `Settings` -> **`Environment variables`（环境变量）**（新版界面也可在 `Variables and Secrets` 中点击 `Add`，类型建议选 `Secret` 加密保存）：

| 变量名（必填） | 示例 / 生成要求 | 用途说明 |
| :--- | :--- | :--- |
| **`ADMIN_PASSWORD`** | 例如 `M!Sub_2026#StrongPwd99` | 后台管理登录强密码（**必改**，未设置时默认为弱口令 `admin`） |
| **`COOKIE_SECRET`** | 64 位随机十六进制字符串 | 登录会话 Cookie 签名密钥，防伪造与重启掉线 |

> 💡 **快速生成 64 位 `COOKIE_SECRET`**：按 `F12` 打开任意浏览器控制台（Console），粘贴以下一行代码回车即可生成并复制：
> ```js
> Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2, '0')).join('')
> ```

### 3.3 重新部署使绑定生效 & 切换 D1 数据库
1. **必须重部署一次**：在 Cloudflare Pages 中修改存储绑定或环境变量后，**不会自动注入到历史构建中**！请切换到顶部的 **`Deployments`（部署）** 标签页，点击最新一条记录右侧的 **`⋯`** 按钮，选择 **`Retry deployment`（重试部署）**。
2. 等待约 30~60 秒重部署完成后，访问页面输入 `ADMIN_PASSWORD` 登录后台。
3. 在后台进入 **「设置 -> 系统设置」**：
   - 将存储后端一键切换至 **D1 数据库**（突破 KV 每日免费写入额度限制）；
   - 按需开启 **节点持久化（Node Snapshots）**，支持后台快照直出与超大订阅 256KB 自动分片，客户端拉取响应可达毫秒级。

---

## Step 4：绑定自定义域名接入 CF CDN + 必配 WAF 防误杀规则（核心避坑）

`*.pages.dev` 默认域名在部分地区存在连通性问题，强烈建议绑定托管在 Cloudflare 上的自有子域名，并配置一条 WAF 放行规则防止代理客户端被 Cloudflare 机器人防火墙误杀。

### 4.1 绑定自定义域名开启 CF CDN
1. 在 Pages 项目顶部切换到 **`Custom domains`（自定义域）** -> 点击 **`Set up a custom domain`**。
2. 输入你的子域名（例如 `sub.example.com`），点击确认自动添加 CNAME 记录（默认开启橙云 **Cloudflare CDN** 与自动 SSL 证书）。

### 4.2 必配 WAF `Skip` 规则（彻底解决 Clash / Sing-box 拉取报 `403`）
Cloudflare 默认的 `Super Bot Fight Mode` 和浏览器完整性检查经常把 Clash Mihomo、Sing-box、Shadowrocket 等非浏览器 User-Agent 拦截为爬虫并返回 `403 Forbidden`（或 HTML 验证码页导致订阅解析失败）。请务必按以下步骤放行订阅路径：

1. 回到 Cloudflare Dashboard 首页，点击进入你的**主域名（如 `example.com`）控制台**。
2. 左侧菜单进入 **`Security`（安全性） -> `WAF`（或新版 `Security rules`） -> `Custom rules`（自定义规则）**，点击 **`Create rule`（创建规则）**。
3. **Rule name（规则名称）**：填写 `Allow-MiSub-Subscriptions`。
4. 点击表达式构建器右上角的 **`Edit expression`（编辑表达式）**，直接复制粘贴以下完整表达式：

```text
(http.request.uri.path wildcard "/sub/*" or http.request.uri.path wildcard "/profiles/*")
```

> ⚠️ **自定义分享 Token 必看提醒**：
> - 上方 `"/profiles/*"` 对应系统默认的订阅组分享路径前缀，`"/sub/*"` 对应订阅接口路径。如果你在 MiSub 后台「设置」中修改了默认的分享 Token（例如将 `profiles` 改成了 `myshare`），请务必将表达式中的 `"/profiles/*"` **同步替换为 `"/myshare/*"`**！
> - 若你的 Cloudflare 套餐界面提示不支持 `wildcard` 语法，也可改用完全等价的 `starts_with` 写法：
>   ```text
>   (starts_with(http.request.uri.path, "/sub/") or starts_with(http.request.uri.path, "/profiles/"))
>   ```

5. 在下方 **Then take action（执行操作）** 下拉框中选择：**`Skip`（跳过）**。
6. 勾选以下需要跳过的安全检查项（点击 `More components to skip` 展开更多选项）：
   - ✅ **`All Super Bot Fight Mode rules`**（超级自动程序攻击模式 — **核心必勾**）
   - ✅ **`Browser Integrity Check`**（浏览器完整性检查 — **核心必勾**）
   - ✅ **`All managed rules`**（托管规则，防止订阅参数触发误报）
7. 点击右下角 **`Deploy`（部署）** 保存生效。此时仅放行带高熵随机 ID 的订阅拉取路径，后台管理页面与 `/api/*` 管理接口依然享受 Cloudflare WAF 全方位保护！

---

## Step 5（可选）：一键部署 `relay-server/` 突破严苛机场封禁 CF IP

如果个别严苛机场在防火墙层面直接封禁了 Cloudflare `AS13335` 全段回源 IP，导致直连与 UA 轮换后仍报 `403` 或空节点，你可以利用本仓库自带的 `relay-server/` 目录，**零成本一键部署到 Vercel** 作为非 CF 回源穿透出口：

### 5.1 Vercel 免费一键部署步骤
1. 使用 GitHub 登录 [Vercel Dashboard](https://vercel.com/dashboard)，点击 **`Add New...` -> `Project`**。
2. 找到你部署 MiSub-CF 的同一个 GitHub 仓库，点击 **`Import`**。
3. 在 **Configure Project** 页面中：
   - 找到 **`Root Directory`（根目录）**，点击右侧 **`Edit`**，选择或输入 **`relay-server`** 并保存（关键一步！）；
   - 展开 **`Environment Variables`（环境变量）**，新增一条变量：
     - **Key**：`RELAY_TOKEN`
     - **Value**：自定义一串高强度随机密钥（如 32 位随机字符，防止网关被外人盗用）。
4. 点击 **`Deploy`**，约 15 秒即可构建完成，获得 Vercel 域名（如 `https://misub-relay-xxx.vercel.app`，国内连 Vercel 只是由 Cloudflare 边缘节点在海外高速访问 Vercel，**无需绑国内可直连域名也能满速工作**，当然也可绑定自有子域名）。
5. 浏览器访问 `https://你的域名.vercel.app/health`，确认返回 `{"ok":true,"service":"misub-relay-server","status":"healthy","authConfigured":true}` 即代表网关就绪。

### 5.2 在 MiSub-CF 后台接入穿透网关
1. 登录 MiSub-CF 后台，进入 **「设置 -> 服务设置 -> CF 防封回源穿透网关」**（也支持在某个严苛机场订阅的独立编辑页中单独配置）：
   - **穿透网关地址**：填入
     ```text
     https://你的域名.vercel.app/api/fetch?url=
     ```
   - **网关鉴权 Token**：填入刚才在 Vercel 配置的 **`RELAY_TOKEN`**。
2. 点击保存。此后普通机场依然走零延迟直连；一旦遇到封禁 CF IP 的严苛机场触发 `403` 或空节点，引擎将自动通过 `relay-server` 携带纯净客户端 UA 穿透拉取，并完整带回机场流量与更新周期响应头！

> 💡 **自有 VPS / Docker 部署**：如果你有海外 VPS，也可直接进入 `relay-server/` 使用 `RELAY_TOKEN="密钥" PORT=8788 node server.mjs` 或 Docker 一行命令启动，详见 [`relay-server/README.md`](relay-server/README.md)。

---

## ✅ 部署完工 1 分钟自检清单

- [ ] 之后每次向 GitHub `main` 分支推送代码，Cloudflare Pages 均会自动触发构建与热更新；
- [ ] 后台「设置 -> 系统设置」已显示当前存储为 **D1 数据库**；
- [ ] 使用 Clash Mihomo / Sing-box 实测导入包含 `?tpl=clash_misub_flagship_pro` 的订阅链接，规则组与节点正常加载且无 `403`；
- [ ] 客户端订阅卡片能够正常显示按所选策略合成的流量进度与到期时间（`Subscription-Userinfo`）；
- [ ] （若配置了 Step 5）添加曾封禁 CF 的机场订阅点击测试刷新，能够自动回退 Relay 成功拉出节点。
