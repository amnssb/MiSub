/**
 * Build a Fetch Proxy URL while preserving the upstream subscription URL and,
 * when possible, passing the upstream User-Agent and optional auth token to
 * proxies that support `ua` / `token` query parameters.
 *
 * MiSub stores fetchProxy as a prefix such as:
 *   https://proxy.example.com/api?url=
 */
export function buildFetchProxyUrl(fetchProxy, targetUrl, userAgent = '', token = '') {
    const proxyPrefix = typeof fetchProxy === 'string' ? fetchProxy.trim() : '';
    if (!proxyPrefix) return targetUrl;

    const encodedTarget = encodeURIComponent(targetUrl);
    const ua = typeof userAgent === 'string' ? userAgent.trim() : '';
    const authToken = typeof token === 'string' ? token.trim() : '';

    const extraParams = [];
    if (ua && !/[?&]ua=/i.test(proxyPrefix)) {
        extraParams.push(`ua=${encodeURIComponent(ua)}`);
    }
    if (authToken && !/[?&](?:token|key)=/i.test(proxyPrefix)) {
        extraParams.push(`token=${encodeURIComponent(authToken)}`);
    }

    if (extraParams.length === 0) {
        return `${proxyPrefix}${encodedTarget}`;
    }

    const urlParamIndex = proxyPrefix.search(/[?&]url=$/i);
    if (urlParamIndex !== -1) {
        const separator = proxyPrefix[urlParamIndex];
        const beforeUrlParam = proxyPrefix.slice(0, urlParamIndex);
        const urlParam = proxyPrefix.slice(urlParamIndex + 1);
        return `${beforeUrlParam}${separator}${extraParams.join('&')}&${urlParam}${encodedTarget}`;
    }

    return `${proxyPrefix}${encodedTarget}`;
}

export const FALLBACK_CLIENT_UAS = Object.freeze([
    'clash.meta/v1.19.10',
    'v2rayN/7.23',
    'Shadowrocket/2.2.60',
]);

export const RELAY_FALLBACK_STATUSES = Object.freeze([
    401, 403, 406, 429, 520, 521, 522, 523, 524, 525, 526,
]);

export function shouldTriggerRelayFallback(status) {
    return RELAY_FALLBACK_STATUSES.includes(Number(status));
}

export function buildRelayHeaders(baseHeaders = {}, proxyToken = '') {
    const token = typeof proxyToken === 'string' ? proxyToken.trim() : '';
    if (!token) return { ...baseHeaders };
    return {
        ...baseHeaders,
        'X-Relay-Token': token,
    };
}

/**
 * Resolve effective Fetch Relay settings by combining per-subscription overrides
 * with global settings.
 *
 * Modes:
 * - 'direct': connect directly to upstream without Relay
 * - 'auto': try direct first; fallback to Relay on WAF/403/52x/timeout/0-nodes
 * - 'force': always fetch via Relay
 */
export function resolveEffectiveFetchProxyConfig(sub = {}, config = {}) {
    const subProxy = typeof sub?.fetchProxy === 'string' ? sub.fetchProxy.trim() : '';
    const subToken = typeof sub?.fetchProxyToken === 'string' ? sub.fetchProxyToken.trim() : '';
    const subMode = typeof sub?.fetchProxyMode === 'string' ? sub.fetchProxyMode.trim().toLowerCase() : '';

    const globalProxy =
        typeof config?.globalFetchProxy === 'string' ? config.globalFetchProxy.trim() : '';
    const globalToken =
        typeof config?.globalFetchProxyToken === 'string'
            ? config.globalFetchProxyToken.trim()
            : '';
    const globalMode =
        typeof config?.globalFetchProxyMode === 'string'
            ? config.globalFetchProxyMode.trim().toLowerCase()
            : 'auto';

    if (subMode === 'direct') {
        return { proxyUrl: '', proxyToken: '', mode: 'direct' };
    }

    if (subProxy) {
        const effectiveToken = subToken || (subProxy === globalProxy ? globalToken : '');
        const mode = subMode === 'auto' ? 'auto' : 'force';
        return { proxyUrl: subProxy, proxyToken: effectiveToken, mode };
    }

    if (globalProxy) {
        if (subMode === 'force') {
            return { proxyUrl: globalProxy, proxyToken: globalToken, mode: 'force' };
        }
        if (subMode === 'auto') {
            return { proxyUrl: globalProxy, proxyToken: globalToken, mode: 'auto' };
        }
        if (globalMode === 'force') {
            return { proxyUrl: globalProxy, proxyToken: globalToken, mode: 'force' };
        }
        if (globalMode === 'off') {
            return { proxyUrl: '', proxyToken: '', mode: 'direct' };
        }
        return { proxyUrl: globalProxy, proxyToken: globalToken, mode: 'auto' };
    }

    return { proxyUrl: '', proxyToken: '', mode: 'direct' };
}

/**
 * Unified 3-tier anti-block subscription fetcher:
 * 1. Direct fetch (or forced Relay if mode === 'force')
 * 2. Optional Client UA rotation retry on 403/WAF/empty-node challenge page
 * 3. Automatic Fetch Relay fallback when mode === 'auto' and Relay is configured
 */
export async function executeSmartSubscriptionFetch({
    targetUrl,
    directUrl = '',
    primaryUa = '',
    sub = null,
    config = null,
    doFetch,
    extractNodes,
}) {
    const { proxyUrl, proxyToken, mode } = resolveEffectiveFetchProxyConfig(
        sub || {},
        config || {}
    );
    const autoUa = Boolean(sub?.autoUaFallback || config?.enableAutoUaFallback === true);
    const effectiveDirectUrl = directUrl || targetUrl;

    const runAttempt = async (reqUrl, ua, isRelay) => {
        const headers = buildRelayHeaders({ 'User-Agent': ua }, isRelay ? proxyToken : '');
        const response = await doFetch(reqUrl, headers, isRelay);
        if (!response.ok) {
            return {
                response,
                buffer: null,
                nodes: [],
                usedRelay: isRelay,
                effectiveUa: ua,
            };
        }
        const buffer = await response.arrayBuffer();
        const nodes = await extractNodes(buffer, response);
        return {
            response,
            buffer,
            nodes: Array.isArray(nodes) ? nodes : [],
            usedRelay: isRelay,
            effectiveUa: ua,
        };
    };

    if (mode === 'force' && proxyUrl) {
        const relayUrl = buildFetchProxyUrl(proxyUrl, targetUrl, primaryUa, proxyToken);
        return runAttempt(relayUrl, primaryUa, true);
    }

    const canFallbackToRelay = mode === 'auto' && Boolean(proxyUrl);
    let directResult = null;
    let directError = null;

    try {
        directResult = await runAttempt(effectiveDirectUrl, primaryUa, false);
    } catch (err) {
        if (!autoUa && !canFallbackToRelay) {
            throw err;
        }
        directError = err;
    }

    if (directResult && directResult.response.ok && directResult.nodes.length > 0) {
        return directResult;
    }

    const needsFallback =
        Boolean(directError) ||
        !directResult ||
        shouldTriggerRelayFallback(directResult.response.status) ||
        (directResult.response.ok && directResult.nodes.length === 0);

    if (!needsFallback) {
        return directResult;
    }

    if (autoUa) {
        const normalizedPrimary = String(primaryUa || '').trim().toLowerCase();
        const altUa = FALLBACK_CLIENT_UAS.find(
            (candidate) => candidate.toLowerCase() !== normalizedPrimary
        );
        if (altUa) {
            try {
                const uaResult = await runAttempt(effectiveDirectUrl, altUa, false);
                if (uaResult.response.ok && uaResult.nodes.length > 0) {
                    return uaResult;
                }
                if (!directResult) {
                    directResult = uaResult;
                }
            } catch (uaErr) {
                if (!directError) directError = uaErr;
            }
        }
    }

    if (canFallbackToRelay) {
        const relayUrl = buildFetchProxyUrl(proxyUrl, targetUrl, primaryUa, proxyToken);
        return runAttempt(relayUrl, primaryUa, true);
    }

    if (directError && !directResult) {
        throw directError;
    }

    return directResult;
}
