import { describe, it, expect, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import yaml from 'js-yaml';
import {
    buildFetchProxyUrl,
    buildRelayHeaders,
    resolveEffectiveFetchProxyConfig,
    executeSmartSubscriptionFetch,
} from '../../functions/utils/fetch-proxy-utils.js';
import {
    SUBSCRIPTION_NO_CACHE_HEADERS,
    buildUserInfoHeaderFromSubscriptions,
    resolveUrlTemplateOverride,
} from '../../functions/modules/subscription/main-handler.js';
import { ProcessorService } from '../../functions/services/processor-service.js';
import FetchRelayCard from '../../src/components/settings/sections/ServiceSettings/FetchRelayCard.vue';
import { createI18n } from '../../src/i18n/index.js';

const SAMPLE_NODE_LIST = [
    'vless://11111111-2222-3333-4444-555555555555@hk.example.com:443?encryption=none&security=tls&sni=hk.example.com&type=ws&host=hk.example.com&path=%2Fws#%F0%9F%87%AD%F0%9F%87%B0%20%E9%A6%99%E6%B8%AF%2001',
    'trojan://secretpass@us.example.com:443?sni=us.example.com#%F0%9F%87%BA%F0%9F%87%B8%20%E7%BE%8E%E5%9B%BD%2001',
    'ss://YWVzLTEyOC1nY206cGFzc3dvcmQ@jp.example.com:8388#%F0%9F%87%AF%F0%9F%87%B5%20%E6%97%A5%E6%9C%AC%2001',
    'ss://YWVzLTEyOC1nY206cGFzc3dvcmQ@sg.example.com:8388#%F0%9F%87%B8%F0%9F%87%AC%20%E6%96%B0%E5%8A%A0%E5%9D%A1%2001',
].join('\n');

describe('Power Mod Enhancements — Smart Anti-Block Fetch Relay', () => {
    it('injects both ua and auth token into fetch proxy URL without duplicating existing params', () => {
        const url = buildFetchProxyUrl(
            'https://relay.example.com/api/fetch?url=',
            'https://airport.example.com/sub?token=abc',
            'clash.meta/v1.19.10',
            'my-secret-key'
        );

        expect(url).toBe(
            'https://relay.example.com/api/fetch?ua=clash.meta%2Fv1.19.10&token=my-secret-key&url=https%3A%2F%2Fairport.example.com%2Fsub%3Ftoken%3Dabc'
        );
        expect(buildRelayHeaders({ 'User-Agent': 'clash.meta' }, 'my-secret-key')).toEqual({
            'User-Agent': 'clash.meta',
            'X-Relay-Token': 'my-secret-key',
        });
    });

    it('resolves global and per-subscription fetch proxy modes accurately', () => {
        const globalCfg = {
            globalFetchProxy: 'https://global-relay.example.com/api/fetch?url=',
            globalFetchProxyToken: 'g-token',
            globalFetchProxyMode: 'auto',
        };

        expect(resolveEffectiveFetchProxyConfig({}, globalCfg)).toEqual({
            proxyUrl: 'https://global-relay.example.com/api/fetch?url=',
            proxyToken: 'g-token',
            mode: 'auto',
        });

        expect(
            resolveEffectiveFetchProxyConfig({ fetchProxyMode: 'direct' }, globalCfg)
        ).toEqual({
            proxyUrl: '',
            proxyToken: '',
            mode: 'direct',
        });

        expect(
            resolveEffectiveFetchProxyConfig(
                { fetchProxy: 'https://sub-relay.example.com/?url=' },
                globalCfg
            )
        ).toEqual({
            proxyUrl: 'https://sub-relay.example.com/?url=',
            proxyToken: '',
            mode: 'force',
        });
    });

    it('automatically falls back to global Fetch Relay when direct CF fetch hits 403 or 0-node challenge', async () => {
        const encoder = new TextEncoder();
        const calls = [];

        const doFetch = vi.fn(async (reqUrl, headers) => {
            calls.push({ reqUrl, headers });
            if (!reqUrl.startsWith('https://relay.example.com')) {
                return new Response('Cloudflare 403 Forbidden', { status: 403 });
            }
            return new Response(encoder.encode(SAMPLE_NODE_LIST), {
                status: 200,
                headers: {
                    'subscription-userinfo': 'upload=100; download=200; total=1000; expire=1900000000',
                },
            });
        });

        const result = await executeSmartSubscriptionFetch({
            targetUrl: 'https://strict-airport.example.com/api/v1/client/subscribe?token=xyz',
            primaryUa: 'v2rayN/7.23',
            sub: { fetchProxyMode: 'global' },
            config: {
                globalFetchProxy: 'https://relay.example.com/api/fetch?url=',
                globalFetchProxyToken: 'relay-sec',
                globalFetchProxyMode: 'auto',
                enableAutoUaFallback: false,
            },
            doFetch,
            extractNodes: (buffer) =>
                new TextDecoder().decode(buffer).split('\n').filter(Boolean),
        });

        expect(calls).toHaveLength(2);
        expect(result.usedRelay).toBe(true);
        expect(result.nodes).toHaveLength(4);
        expect(calls[1].reqUrl).toContain('https://relay.example.com/api/fetch?');
        expect(calls[1].reqUrl).toContain('token=relay-sec');
        expect(calls[1].headers['X-Relay-Token']).toBe('relay-sec');
    });

    it('recovers via client User-Agent rotation when direct fetch blocks default UA', async () => {
        const encoder = new TextEncoder();
        const uas = [];

        const result = await executeSmartSubscriptionFetch({
            targetUrl: 'https://ua-filter-airport.example.com/sub',
            primaryUa: 'MiSub/1.0',
            sub: {},
            config: {
                enableAutoUaFallback: true,
                globalFetchProxy: '',
            },
            doFetch: async (_reqUrl, headers) => {
                uas.push(headers['User-Agent']);
                if (headers['User-Agent'] === 'MiSub/1.0') {
                    return new Response('Blocked UA', { status: 403 });
                }
                return new Response(encoder.encode(SAMPLE_NODE_LIST), { status: 200 });
            },
            extractNodes: (buffer) =>
                new TextDecoder().decode(buffer).split('\n').filter(Boolean),
        });

        expect(uas).toEqual(['MiSub/1.0', 'clash.meta/v1.19.10']);
        expect(result.usedRelay).toBe(false);
        expect(result.nodes).toHaveLength(4);
    });
});

describe('Power Mod Enhancements — Flagship Builtin Templates & URL Controls', () => {
    it.each([
        'clash_misub_flagship_pro',
        'clash_misub_low_latency',
        'clash_misub_ai_dev_pro',
    ])('renders %s natively into valid Clash YAML and Sing-box 1.14+ JSON without external backend', async (tplId) => {
        const clashOut = await ProcessorService.renderOutput({
            targetFormat: 'clash',
            combinedNodeList: SAMPLE_NODE_LIST,
            subName: 'MiSub-Pro',
            config: { UpdateInterval: 86400 },
            builtinOptions: { isMeta: true, enableUdp: true, ruleLevel: 'std' },
            templateSource: { kind: 'builtin', value: tplId },
        });

        const parsedClash = yaml.load(clashOut.content);
        expect(parsedClash.proxies.length).toBe(4);
        expect(Array.isArray(parsedClash['proxy-groups'])).toBe(true);
        expect(Array.isArray(parsedClash.rules)).toBe(true);
        expect(parsedClash.rules.at(-1)).toContain('🐟 漏网之鱼');

        const singboxOut = await ProcessorService.renderOutput({
            targetFormat: 'singbox',
            combinedNodeList: SAMPLE_NODE_LIST,
            subName: 'MiSub-Pro',
            config: { UpdateInterval: 86400 },
            builtinOptions: { enableUdp: true, ruleLevel: 'std' },
            templateSource: { kind: 'builtin', value: tplId },
        });

        const parsedSingbox = JSON.parse(singboxOut.content);
        expect(Array.isArray(parsedSingbox.outbounds)).toBe(true);
        expect(parsedSingbox.route?.rules?.length).toBeGreaterThan(5);
    });

    it('allows whitelist builtin and safe custom: template overrides via URL query while blocking SSRF URLs', () => {
        expect(resolveUrlTemplateOverride('clash_misub_flagship_pro')).toEqual({
            kind: 'builtin',
            value: 'clash_misub_flagship_pro',
        });
        expect(resolveUrlTemplateOverride('builtin:clash_misub_ai_dev_pro')).toEqual({
            kind: 'builtin',
            value: 'clash_misub_ai_dev_pro',
        });
        expect(resolveUrlTemplateOverride('custom:my_local_tpl-1')).toEqual({
            kind: 'custom',
            value: 'my_local_tpl-1',
        });
        expect(resolveUrlTemplateOverride('https://evil.example.com/ssrf.ini')).toBeNull();
        expect(resolveUrlTemplateOverride('unknown_builtin_id')).toBeNull();
    });

    it('supports sum, primary, unlimited, and none multi-airport Subscription-Userinfo strategies', () => {
        const subs = [
            {
                id: 'sub-1',
                enabled: true,
                userInfo: { upload: 10, download: 20, total: 100, expire: 1800000000 },
            },
            {
                id: 'sub-2',
                enabled: true,
                userInfo: { upload: 50, download: 100, total: 500, expire: 1900000000 },
            },
        ];
        const ctx = { config: { mergeExpireStrategy: 'max', defaultUserInfoStrategy: 'sum' } };

        expect(buildUserInfoHeaderFromSubscriptions(ctx, subs, '', 'sum')).toBe(
            'upload=60; download=120; total=600; expire=1900000000'
        );
        expect(buildUserInfoHeaderFromSubscriptions(ctx, subs, '', 'primary')).toBe(
            'upload=10; download=20; total=100; expire=1800000000'
        );
        expect(buildUserInfoHeaderFromSubscriptions(ctx, subs, '', 'unlimited')).toMatch(
            /^upload=0; download=0; total=109951162777600; expire=1900000000$/
        );
        expect(buildUserInfoHeaderFromSubscriptions(ctx, subs, '', 'none')).toBeNull();
    });

    it('enforces strict Cloudflare CDN anti-cache headers on subscription outputs', () => {
        expect(SUBSCRIPTION_NO_CACHE_HEADERS['Cache-Control']).toContain('private');
        expect(SUBSCRIPTION_NO_CACHE_HEADERS['Cache-Control']).toContain('no-store');
        expect(SUBSCRIPTION_NO_CACHE_HEADERS['Cloudflare-CDN-Cache-Control']).toBe('no-store');
    });

    it('renders FetchRelayCard cleanly in English without leaking Chinese or raw i18n keys', () => {
        const wrapper = mount(FetchRelayCard, {
            props: {
                settings: {
                    globalFetchProxy: 'https://relay.example.com/api/fetch?url=',
                    globalFetchProxyToken: 'sec',
                    globalFetchProxyMode: 'auto',
                    enableAutoUaFallback: true,
                    defaultUserInfoStrategy: 'sum',
                },
            },
            global: {
                plugins: [createI18n({ initialLocale: 'en-US' })],
                stubs: { Switch: true },
            },
        });

        expect(wrapper.text()).toContain('Anti-Block Fetch Relay & Traffic Strategy');
        expect(wrapper.text()).toContain('Relay Ready');
        expect(wrapper.text()).not.toMatch(/[\u4e00-\u9fff]/);
        expect(wrapper.text()).not.toContain('settings.');
    });
});
