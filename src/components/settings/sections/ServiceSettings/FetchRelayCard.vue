<script setup>
    import { computed, ref } from 'vue';
    import { useI18n } from '@/i18n/index.js';
    import Switch from '@/components/ui/Switch.vue';

    const { t } = useI18n();

    const props = defineProps({
        settings: {
            type: Object,
            required: true,
        },
    });

    const showToken = ref(false);

    const relayMode = computed({
        get: () => props.settings.globalFetchProxyMode || 'auto',
        set: (val) => {
            props.settings.globalFetchProxyMode = val;
        },
    });

    const userInfoStrategy = computed({
        get: () => props.settings.defaultUserInfoStrategy || 'sum',
        set: (val) => {
            props.settings.defaultUserInfoStrategy = val;
        },
    });

    const isRelayActive = computed(() => {
        const mode = relayMode.value;
        const url = String(props.settings.globalFetchProxy || '').trim();
        return mode !== 'off' && url.length > 0;
    });
</script>

<template>
    <div
        class="rounded-xl border border-gray-100/80 bg-white/90 p-6 shadow-xs dark:border-white/10 dark:bg-gray-900/70 space-y-5"
    >
        <div class="flex items-center justify-between gap-4">
            <div class="flex items-center gap-3">
                <div
                    class="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-500/10"
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        class="h-5 w-5 text-indigo-600 dark:text-indigo-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        stroke-width="2"
                    >
                        <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                        />
                    </svg>
                </div>
                <div>
                    <h3 class="text-base font-semibold text-gray-900 dark:text-white">
                        {{ t('settings.fetchRelayTitle') }}
                    </h3>
                    <p class="text-xs text-gray-500 dark:text-gray-400">
                        {{ t('settings.fetchRelayDesc') }}
                    </p>
                </div>
            </div>
            <span
                v-if="isRelayActive"
                class="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
            >
                {{ t('settings.fetchRelayActive') }}
            </span>
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
                <label class="mb-1.5 block text-xs font-medium text-gray-600 dark:text-gray-300">
                    {{ t('settings.fetchRelayModeLabel') }}
                </label>
                <select
                    v-model="relayMode"
                    class="block w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs text-gray-900 focus:border-indigo-500 focus-visible:ring-indigo-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                >
                    <option value="auto">{{ t('settings.fetchRelayModeAuto') }}</option>
                    <option value="force">{{ t('settings.fetchRelayModeForce') }}</option>
                    <option value="off">{{ t('settings.fetchRelayModeOff') }}</option>
                </select>
            </div>

            <div>
                <label class="mb-1.5 block text-xs font-medium text-gray-600 dark:text-gray-300">
                    {{ t('settings.userInfoStrategyTitle') }}
                </label>
                <select
                    v-model="userInfoStrategy"
                    class="block w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs text-gray-900 focus:border-indigo-500 focus-visible:ring-indigo-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                >
                    <option value="sum">{{ t('settings.userInfoStrategySum') }}</option>
                    <option value="primary">{{ t('settings.userInfoStrategyPrimary') }}</option>
                    <option value="unlimited">{{ t('settings.userInfoStrategyUnlimited') }}</option>
                    <option value="none">{{ t('settings.userInfoStrategyNone') }}</option>
                </select>
            </div>
        </div>

        <div v-if="relayMode !== 'off'" class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
                <label class="mb-1.5 block text-xs font-medium text-gray-600 dark:text-gray-300">
                    {{ t('settings.fetchRelayUrlLabel') }}
                </label>
                <input
                    v-model.trim="settings.globalFetchProxy"
                    type="url"
                    :placeholder="t('settings.fetchRelayUrlPlaceholder')"
                    class="block w-full rounded-lg border border-gray-200 bg-white px-3 py-2 font-mono text-xs text-gray-900 focus:border-indigo-500 focus-visible:ring-indigo-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                />
            </div>

            <div>
                <label class="mb-1.5 block text-xs font-medium text-gray-600 dark:text-gray-300">
                    {{ t('settings.fetchRelayTokenLabel') }}
                </label>
                <div class="flex gap-2">
                    <input
                        v-model.trim="settings.globalFetchProxyToken"
                        :type="showToken ? 'text' : 'password'"
                        :placeholder="t('settings.fetchRelayTokenPlaceholder')"
                        class="block w-full rounded-lg border border-gray-200 bg-white px-3 py-2 font-mono text-xs text-gray-900 focus:border-indigo-500 focus-visible:ring-indigo-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                    />
                    <button
                        type="button"
                        @click="showToken = !showToken"
                        class="shrink-0 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs font-medium text-gray-600 hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
                    >
                        {{
                            showToken
                                ? t('settings.fetchRelayHideToken')
                                : t('settings.fetchRelayShowToken')
                        }}
                    </button>
                </div>
            </div>
        </div>

        <div
            class="flex items-center justify-between gap-4 rounded-lg border border-gray-100 bg-gray-50/60 px-4 py-3 dark:border-white/5 dark:bg-white/5"
        >
            <div>
                <div class="text-xs font-semibold text-gray-800 dark:text-gray-200">
                    {{ t('settings.autoUaFallbackTitle') }}
                </div>
                <p class="mt-0.5 text-[11px] text-gray-500 dark:text-gray-400">
                    {{ t('settings.autoUaFallbackDesc') }}
                </p>
            </div>
            <Switch v-model="settings.enableAutoUaFallback" />
        </div>

        <p class="text-[10px] leading-relaxed text-gray-500 dark:text-gray-400">
            {{ t('settings.fetchRelayHint') }}
        </p>
    </div>
</template>
