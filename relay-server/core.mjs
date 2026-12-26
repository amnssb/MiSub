import { createHash, timingSafeEqual } from 'node:crypto';
import { lookup as defaultDnsLookup } from 'node:dns/promises';
import { isIP, isIPv4 } from 'node:net';

export const DEFAULT_USER_AGENT = 'clash.meta/v1.19.10';
export const DEFAULT_TIMEOUT_MS = 18_000;
export const MAX_REDIRECTS = 5;
export const DEFAULT_MAX_RESPONSE_BYTES = 32 * 1024 * 1024; // 32 MiB

export const PASSTHROUGH_SUBSCRIPTION_HEADERS = [
  'subscription-userinfo',
  'profile-update-interval',
  'profile-title',
  'profile-web-page-url',
  'content-disposition',
  'content-type'
];

export const EXPOSED_SUBSCRIPTION_HEADERS =
  'subscription-userinfo, profile-update-interval, profile-title, profile-web-page-url, content-disposition';

export const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, X-Relay-Token, Authorization, User-Agent',
  'Access-Control-Expose-Headers': EXPOSED_SUBSCRIPTION_HEADERS,
  'Access-Control-Max-Age': '86400'
};

const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);

const BLOCKED_EXACT_HOSTS = new Set([
  'localhost',
  'ip6-localhost',
  'ip6-loopback',
  'metadata',
  'metadata.google.internal',
  'instance-data'
]);

const BLOCKED_HOST_SUFFIXES = [
  '.localhost',
  '.local',
  '.internal',
  '.home.arpa',
  '.lan'
];

export class RelayError extends Error {
  constructor(status, message, code = 'RELAY_ERROR') {
    super(message);
    this.name = 'RelayError';
    this.status = status;
    this.code = code;
  }
}

export function jsonResponse(status, payload, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
      ...CORS_HEADERS,
      ...extraHeaders
    }
  });
}

export function handleCorsPreflight() {
  return new Response(null, {
    status: 204,
    headers: {
      ...CORS_HEADERS,
      'Cache-Control': 'private, no-store'
    }
  });
}

/**
 * 常量时间字符串比对，通过固定长度 SHA-256 摘要调用 timingSafeEqual，避免泄露密钥长度与时序特征。
 */
export function constantTimeTokenMatch(provided, expected) {
  if (typeof provided !== 'string' || typeof expected !== 'string') {
    return false;
  }
  if (provided.length === 0 || expected.length === 0) {
    return false;
  }
  const digestProvided = createHash('sha256').update(provided, 'utf8').digest();
  const digestExpected = createHash('sha256').update(expected, 'utf8').digest();
  const matched = timingSafeEqual(digestProvided, digestExpected);
  return matched && provided.length === expected.length;
}

export function extractRequestToken(request, urlObj) {
  const queryToken = urlObj.searchParams.get('token') ?? urlObj.searchParams.get('key');
  if (queryToken && queryToken.trim()) {
    return queryToken.trim();
  }
  const headerToken = request.headers.get('x-relay-token');
  if (headerToken && headerToken.trim()) {
    return headerToken.trim();
  }
  const authHeader = request.headers.get('authorization') || '';
  if (/^bearer\s+/i.test(authHeader)) {
    return authHeader.replace(/^bearer\s+/i, '').trim();
  }
  return '';
}

export function normalizeHostname(rawHostname) {
  let host = String(rawHostname || '').trim().toLowerCase();
  if (host.startsWith('[') && host.endsWith(']')) {
    host = host.slice(1, -1);
  }
  host = host.replace(/\.+$/, '');
  return host;
}

export function isBlockedIPv4(ip) {
  if (!isIPv4(ip)) {
    return true;
  }
  const octets = ip.split('.').map((part) => Number(part));
  if (octets.length !== 4 || octets.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b, c] = octets;

  if (a === 0) return true; // 0.0.0.0/8 当前网络
  if (a === 10) return true; // 10.0.0.0/8 私有网络
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT / 云厂商内网服务
  if (a === 127) return true; // 127.0.0.0/8 本地环回
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 链路本地与云元数据 (169.254.169.254)
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12 私有网络
  if (a === 192 && b === 0 && c === 0) return true; // 192.0.0.0/24 IETF 协议保留
  if (a === 192 && b === 0 && c === 2) return true; // 192.0.2.0/24 TEST-NET-1
  if (a === 192 && b === 168) return true; // 192.168.0.0/16 私有网络
  if (a === 198 && (b === 18 || b === 19)) return true; // 198.18.0.0/15 基准测试 / Fake-IP
  if (a === 198 && b === 51 && c === 100) return true; // 198.51.100.0/24 TEST-NET-2
  if (a === 203 && b === 0 && c === 113) return true; // 203.0.113.0/24 TEST-NET-3
  if (a >= 224) return true; // 224.0.0.0/4 组播及 240.0.0.0/4 保留/广播

  return false;
}

export function parseIPv6Words(ip) {
  let working = normalizeHostname(ip);
  if (!working || working.includes('%')) {
    return null;
  }

  // 处理尾部内嵌点分 IPv4（如 ::ffff:127.0.0.1）
  if (working.includes('.')) {
    const lastColon = working.lastIndexOf(':');
    if (lastColon === -1) return null;
    const v4Part = working.slice(lastColon + 1);
    if (!isIPv4(v4Part)) return null;
    const [a, b, c, d] = v4Part.split('.').map(Number);
    const high = ((a << 8) | b).toString(16);
    const low = ((c << 8) | d).toString(16);
    working = `${working.slice(0, lastColon)}:${high}:${low}`;
  }

  const halves = working.split('::');
  if (halves.length > 2) {
    return null;
  }

  let groups;
  if (halves.length === 2) {
    const left = halves[0] ? halves[0].split(':') : [];
    const right = halves[1] ? halves[1].split(':') : [];
    const missing = 8 - (left.length + right.length);
    if (missing < 1) return null;
    groups = [...left, ...Array(missing).fill('0'), ...right];
  } else {
    groups = working.split(':');
    if (groups.length !== 8) return null;
  }

  const words = [];
  for (const g of groups) {
    if (!/^[0-9a-f]{1,4}$/i.test(g)) {
      return null;
    }
    words.push(Number.parseInt(g, 16));
  }
  return words;
}

export function isBlockedIPv6(ip) {
  if (String(ip).includes('%')) {
    return true;
  }
  const w = parseIPv6Words(ip);
  if (!w) {
    return true;
  }

  // ::/128 未指定地址
  if (w.every((word) => word === 0)) return true;
  // ::1/128 环回地址
  if (w.slice(0, 7).every((word) => word === 0) && w[7] === 1) return true;
  // fc00::/7 唯一本地地址 (ULA)
  if ((w[0] & 0xfe00) === 0xfc00) return true;
  // fe80::/10 链路本地地址
  if ((w[0] & 0xffc0) === 0xfe80) return true;
  // fec0::/10 废弃站点本地地址
  if ((w[0] & 0xffc0) === 0xfec0) return true;
  // ff00::/8 组播地址
  if ((w[0] & 0xff00) === 0xff00) return true;
  // 2001:db8::/32 文档示例地址
  if (w[0] === 0x2001 && w[1] === 0x0db8) return true;

  // 检查内嵌 IPv4 的 IPv6 映射/转换段 (::ffff:0:0/96, ::/96, ::ffff:0:0:0/96, NAT64 64:ff9b::/96)
  const isV4Mapped = w[0] === 0 && w[1] === 0 && w[2] === 0 && w[3] === 0 && w[4] === 0 && w[5] === 0xffff;
  const isV4Compat = w[0] === 0 && w[1] === 0 && w[2] === 0 && w[3] === 0 && w[4] === 0 && w[5] === 0;
  const isV4Translated = w[0] === 0 && w[1] === 0 && w[2] === 0 && w[3] === 0 && w[4] === 0xffff && w[5] === 0;
  const isNat64 = w[0] === 0x0064 && w[1] === 0xff9b && w[2] === 0 && w[3] === 0 && w[4] === 0 && w[5] === 0;

  if (isV4Mapped || isV4Compat || isV4Translated || isNat64) {
    const embeddedV4 = `${w[6] >> 8}.${w[6] & 0xff}.${w[7] >> 8}.${w[7] & 0xff}`;
    if (isBlockedIPv4(embeddedV4)) return true;
  }

  // 2002::/16 (6to4 隧道嵌入前 32 位 IPv4)
  if (w[0] === 0x2002) {
    const embedded6to4 = `${w[1] >> 8}.${w[1] & 0xff}.${w[2] >> 8}.${w[2] & 0xff}`;
    if (isBlockedIPv4(embedded6to4)) return true;
  }

  return false;
}

export function isBlockedHostOrIp(rawHostname) {
  const host = normalizeHostname(rawHostname);
  if (!host || host.includes('%') || /\s/.test(host)) {
    return true;
  }

  if (BLOCKED_EXACT_HOSTS.has(host)) {
    return true;
  }
  if (BLOCKED_HOST_SUFFIXES.some((suffix) => host.endsWith(suffix))) {
    return true;
  }

  const ipVersion = isIP(host);
  if (ipVersion === 4) {
    return isBlockedIPv4(host);
  }
  if (ipVersion === 6) {
    return isBlockedIPv6(host);
  }

  // 拒绝无点号的单标签内网容器名（如 http://redis:6379）或纯十进制/十六进制变形整数主机名
  if (!host.includes('.') || /^\d+$/.test(host) || /^0x[0-9a-f]+$/i.test(host)) {
    return true;
  }

  return false;
}

async function lookupWithSignal(hostname, dnsLookupImpl, signal) {
  if (signal?.aborted) {
    throw signal.reason || new DOMException('The operation was aborted.', 'TimeoutError');
  }
  const lookupPromise = dnsLookupImpl(hostname, { all: true, verbatim: true });
  if (!signal) {
    return lookupPromise;
  }
  return new Promise((resolve, reject) => {
    const onAbort = () => {
      reject(signal.reason || new DOMException('The operation was aborted.', 'TimeoutError'));
    };
    signal.addEventListener('abort', onAbort, { once: true });
    lookupPromise.then(
      (res) => {
        signal.removeEventListener('abort', onAbort);
        resolve(res);
      },
      (err) => {
        signal.removeEventListener('abort', onAbort);
        reject(err);
      }
    );
  });
}

/**
 * 严格校验目标 URL 安全性（协议、凭据、主机名、私有/保留 IPv4 & IPv6、DNS 重绑定防护）。
 */
export async function assertSafeTargetUrl(rawUrl, options = {}) {
  const { signal, skipDnsCheck = false, dnsLookupImpl = defaultDnsLookup } = options;

  let parsed;
  try {
    parsed = new URL(String(rawUrl));
  } catch {
    throw new RelayError(400, 'Invalid target URL format', 'INVALID_URL');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new RelayError(403, 'Disallowed URL protocol: only http: and https: are permitted', 'SSRF_PROTOCOL_BLOCKED');
  }

  if (parsed.username || parsed.password) {
    throw new RelayError(403, 'Disallowed URL credentials in target address', 'SSRF_CREDENTIALS_BLOCKED');
  }

  const cleanHost = normalizeHostname(parsed.hostname);
  if (isBlockedHostOrIp(cleanHost)) {
    throw new RelayError(
      403,
      `SSRF protection blocked private, local, or reserved host: ${cleanHost || '<empty>'}`,
      'SSRF_HOST_BLOCKED'
    );
  }

  // 非字面量 IP 的公网域名执行 DNS 解析校验，防止 nip.io / DNS Rebinding 指向 127.0.0.1 或 169.254.169.254
  if (isIP(cleanHost) === 0 && !skipDnsCheck) {
    let records;
    try {
      records = await lookupWithSignal(cleanHost, dnsLookupImpl, signal);
    } catch (err) {
      if (err?.name === 'TimeoutError' || err?.name === 'AbortError') {
        throw err;
      }
      throw new RelayError(502, `DNS lookup failed for upstream host: ${cleanHost}`, 'UPSTREAM_DNS_FAILED');
    }

    if (!Array.isArray(records) || records.length === 0) {
      throw new RelayError(502, `DNS lookup returned no addresses for upstream host: ${cleanHost}`, 'UPSTREAM_DNS_EMPTY');
    }

    for (const rec of records) {
      if (!rec?.address || isBlockedHostOrIp(rec.address)) {
        throw new RelayError(
          403,
          `SSRF protection blocked domain ${cleanHost} resolving to private/reserved IP`,
          'SSRF_DNS_REBIND_BLOCKED'
        );
      }
    }
  }

  return parsed;
}

/**
 * 解析发往上游的纯净客户端 User-Agent：
 * Query ?ua= > 请求头 user-agent（剥离含 Cloudflare-Workers 的默认头） > 'clash.meta/v1.19.10'
 */
export function resolveUpstreamUserAgent(request, urlObj) {
  const sanitizeUa = (val) => String(val || '').replace(/[\r\n\0]+/g, ' ').trim();

  const queryUa = sanitizeUa(urlObj.searchParams.get('ua'));
  if (queryUa) {
    return queryUa;
  }

  const headerUa = sanitizeUa(request.headers.get('user-agent'));
  if (headerUa && !/cloudflare-workers/i.test(headerUa)) {
    return headerUa;
  }

  return DEFAULT_USER_AGENT;
}

async function readBodyWithLimit(response, maxBytes) {
  if (!response.body) {
    return new Uint8Array(0);
  }
  const reader = response.body.getReader();
  const chunks = [];
  let total = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        total += value.byteLength;
        if (total > maxBytes) {
          await reader.cancel().catch(() => {});
          throw new RelayError(
            502,
            `Upstream response exceeded maximum allowed size (${maxBytes} bytes)`,
            'UPSTREAM_TOO_LARGE'
          );
        }
        chunks.push(value);
      }
    }
  } finally {
    reader.releaseLock();
  }

  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return merged;
}

/**
 * 核心代理处理入口（Web Standard Request -> Response）
 */
export async function handleRelayRequest(request, options = {}) {
  const env = options.env ?? process.env ?? {};
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;
  const dnsLookupImpl = options.dnsLookupImpl ?? defaultDnsLookup;

  if (request.method === 'OPTIONS') {
    return handleCorsPreflight();
  }

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return jsonResponse(405, { ok: false, error: 'Method Not Allowed: only GET, HEAD, and OPTIONS are supported' });
  }

  let reqUrl;
  try {
    reqUrl = new URL(request.url);
  } catch {
    return jsonResponse(400, { ok: false, error: 'Malformed request URL' });
  }

  if (
    reqUrl.pathname === '/health' ||
    reqUrl.pathname === '/healthz' ||
    (reqUrl.searchParams.get('health') === '1' && !reqUrl.searchParams.has('url'))
  ) {
    return jsonResponse(200, {
      ok: true,
      service: 'misub-relay-server',
      status: 'healthy',
      authConfigured: Boolean((env.RELAY_TOKEN || '').trim())
    });
  }

  // 1. Token 常量时间鉴权
  const expectedToken = String(env.RELAY_TOKEN || '').trim();
  if (expectedToken) {
    const providedToken = extractRequestToken(request, reqUrl);
    if (!constantTimeTokenMatch(providedToken, expectedToken)) {
      return jsonResponse(401, {
        ok: false,
        error: 'Unauthorized: invalid or missing relay token'
      });
    }
  }

  // 2. 提取并校验 ?url=
  const rawTargetUrl = (reqUrl.searchParams.get('url') || '').trim();
  if (!rawTargetUrl) {
    return jsonResponse(400, {
      ok: false,
      error: 'Missing required query parameter: url'
    });
  }

  const configuredTimeout = Number.parseInt(String(env.RELAY_TIMEOUT_MS || ''), 10);
  const timeoutMs =
    Number.isFinite(configuredTimeout) && configuredTimeout >= 1_000 && configuredTimeout <= 60_000
      ? configuredTimeout
      : DEFAULT_TIMEOUT_MS;

  const maxResponseBytes = options.maxResponseBytes ?? DEFAULT_MAX_RESPONSE_BYTES;
  const skipDnsCheck = options.skipDnsCheck ?? env.RELAY_SKIP_DNS_CHECK === '1';
  const signal = AbortSignal.timeout(timeoutMs);

  try {
    // 3. 初始目标 SSRF 校验
    let currentUrl = await assertSafeTargetUrl(rawTargetUrl, {
      signal,
      skipDnsCheck,
      dnsLookupImpl
    });

    // 4. 构造零代理痕迹的纯净上游请求头（绝不携带 cf-* / x-forwarded-* / x-real-ip 等）
    const upstreamUserAgent = resolveUpstreamUserAgent(request, reqUrl);
    const upstreamHeaders = new Headers({
      'User-Agent': upstreamUserAgent,
      Accept: '*/*'
    });

    // 5. 手动跟随最多 5 次重定向，并对每一跳执行完整 SSRF 校验
    let upstreamRes = null;
    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      upstreamRes = await fetchImpl(currentUrl.toString(), {
        method: request.method === 'HEAD' ? 'HEAD' : 'GET',
        headers: upstreamHeaders,
        redirect: 'manual',
        signal
      });

      if (!REDIRECT_STATUSES.has(upstreamRes.status)) {
        break;
      }

      await upstreamRes.body?.cancel?.().catch(() => {});

      const location = upstreamRes.headers.get('location');
      if (!location) {
        throw new RelayError(502, `Upstream returned ${upstreamRes.status} redirect without Location header`, 'INVALID_REDIRECT');
      }

      if (hop === MAX_REDIRECTS) {
        throw new RelayError(502, `Too many upstream redirects (exceeded max ${MAX_REDIRECTS} hops)`, 'TOO_MANY_REDIRECTS');
      }

      let resolvedNextUrl;
      try {
        resolvedNextUrl = new URL(location, currentUrl).toString();
      } catch {
        throw new RelayError(502, 'Upstream returned malformed redirect Location URL', 'INVALID_REDIRECT_URL');
      }

      currentUrl = await assertSafeTargetUrl(resolvedNextUrl, {
        signal,
        skipDnsCheck,
        dnsLookupImpl
      });
    }

    // 6. 原样提取并透传 6 大核心订阅响应头 + 防缓存与 CORS 暴露头
    const responseHeaders = new Headers();
    for (const headerName of PASSTHROUGH_SUBSCRIPTION_HEADERS) {
      const value = upstreamRes.headers.get(headerName);
      if (value !== null && value !== '') {
        responseHeaders.set(headerName, value);
      }
    }
    if (!responseHeaders.has('content-type')) {
      responseHeaders.set('content-type', 'text/plain; charset=utf-8');
    }

    responseHeaders.set('Cache-Control', 'private, no-store');
    responseHeaders.set('Access-Control-Allow-Origin', '*');
    responseHeaders.set('Access-Control-Expose-Headers', EXPOSED_SUBSCRIPTION_HEADERS);
    responseHeaders.set('X-Content-Type-Options', 'nosniff');

    if (request.method === 'HEAD') {
      await upstreamRes.body?.cancel?.().catch(() => {});
      return new Response(null, {
        status: upstreamRes.status,
        headers: responseHeaders
      });
    }

    const bodyBytes = await readBodyWithLimit(upstreamRes, maxResponseBytes);
    return new Response(bodyBytes, {
      status: upstreamRes.status,
      headers: responseHeaders
    });
  } catch (err) {
    if (err instanceof RelayError) {
      return jsonResponse(err.status, {
        ok: false,
        error: err.message,
        code: err.code
      });
    }

    if (err?.name === 'TimeoutError' || err?.name === 'AbortError') {
      return jsonResponse(504, {
        ok: false,
        error: `Upstream request timed out after ${timeoutMs}ms`,
        code: 'UPSTREAM_TIMEOUT'
      });
    }

    return jsonResponse(502, {
      ok: false,
      error: `Upstream fetch failed: ${err?.message || 'network error'}`,
      code: 'UPSTREAM_FETCH_FAILED'
    });
  }
}
