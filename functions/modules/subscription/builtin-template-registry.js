export const BUILTIN_TEMPLATE_REGISTRY = {
    clash_misub_minimal: {
        id: 'clash_misub_minimal',
        name: 'MiSub 极简默认分流',
        target: 'clash',
        format: 'ini',
        description:
            '更偏日常使用的极简模板，仅保留主选择、自动选择、常用媒体与兜底分组，适合作为统一模板主线默认配置。',
        content: `[custom]
ruleset=🎬 流媒体,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/ProxyMedia.list
ruleset=📲 电报消息,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Telegram.list
ruleset=🎯 全球直连,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/ChinaDomain.list
ruleset=🎯 全球直连,[]GEOIP,CN
ruleset=🐟 漏网之鱼,[]FINAL

custom_proxy_group=🚀 节点选择\`select\`[]♻️ 自动选择\`[]🔯 故障转移\`[]<%regionStrategyChain%>\`[]☑️ 手动切换\`[]DIRECT
custom_proxy_group=♻️ 自动选择\`url-test\`.*\`http://www.gstatic.com/generate_204\`300,,50
custom_proxy_group=🔯 故障转移\`fallback\`.*\`http://www.gstatic.com/generate_204\`300,,50
custom_proxy_group=☑️ 手动切换\`select\`.*
custom_proxy_group=🎬 流媒体\`select\`[]🚀 节点选择\`[]♻️ 自动选择\`[]DIRECT
custom_proxy_group=📲 电报消息\`select\`[]🚀 节点选择\`[]♻️ 自动选择\`[]DIRECT
custom_proxy_group=🎯 全球直连\`select\`[]DIRECT\`[]🚀 节点选择
custom_proxy_group=🐟 漏网之鱼\`select\`[]🚀 节点选择\`[]♻️ 自动选择\`[]DIRECT

enable_rule_generator=true
overwrite_original_rules=true`,
    },
    clash_acl4ssr_lite: {
        id: 'clash_acl4ssr_lite',
        name: 'ACL4SSR 精简分流',
        target: 'clash',
        format: 'ini',
        description: '内置精简 ACL4SSR 分流模板，保留常用分组和核心规则，适合作为轻量默认预设。',
        content: `[custom]
ruleset=🎯 全球直连,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/LocalAreaNetwork.list
ruleset=🛑 广告拦截,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/BanAD.list
ruleset=📲 电报消息,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Telegram.list
ruleset=📹 油管视频,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/YouTube.list
ruleset=🎥 奈飞视频,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/Netflix.list
ruleset=🚀 节点选择,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/ProxyGFWlist.list
ruleset=🎯 全球直连,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/ChinaDomain.list
ruleset=🎯 全球直连,[]GEOIP,CN
ruleset=🐟 漏网之鱼,[]FINAL

custom_proxy_group=🚀 节点选择\`select\`[]♻️ 自动选择\`[]<%regionStrategyChain%>\`[]☑️ 手动切换\`[]DIRECT
custom_proxy_group=☑️ 手动切换\`select\`.*
custom_proxy_group=♻️ 自动选择\`url-test\`[]<%regionStrategyChain%>\`http://www.gstatic.com/generate_204\`300,,50
custom_proxy_group=📲 电报消息\`select\`[]🚀 节点选择\`[]♻️ 自动选择\`[]DIRECT
custom_proxy_group=📹 油管视频\`select\`[]🚀 节点选择\`[]♻️ 自动选择\`[]DIRECT
custom_proxy_group=🎥 奈飞视频\`select\`[]🚀 节点选择\`[]♻️ 自动选择\`[]DIRECT
custom_proxy_group=🎯 全球直连\`select\`[]DIRECT\`[]🚀 节点选择
custom_proxy_group=🛑 广告拦截\`select\`[]REJECT\`[]DIRECT
custom_proxy_group=🐟 漏网之鱼\`select\`[]🚀 节点选择\`[]♻️ 自动选择\`[]DIRECT
custom_proxy_group=🇭🇰 香港节点\`url-test\`(港|HK|Hong Kong|HKG)\`http://www.gstatic.com/generate_204\`300,,50
custom_proxy_group=🇯🇵 日本节点\`url-test\`(日本|JP|Japan|Tokyo|NRT|KIX)\`http://www.gstatic.com/generate_204\`300,,50
custom_proxy_group=🇺🇸 美国节点\`url-test\`(美|US|United States|LAX|SJC|SEA)\`http://www.gstatic.com/generate_204\`300,,100

enable_rule_generator=true
overwrite_original_rules=true`,
    },
    clash_misub_media_ai: {
        id: 'clash_misub_media_ai',
        name: 'MiSub 流媒体与 AI 分流',
        target: 'clash',
        format: 'ini',
        description: '面向常见流媒体和 AI 服务场景的内置模板，保留自动选择、地区组和核心服务分流。',
        content: `[custom]
ruleset=🤖 AI 服务,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/OpenAi.list
ruleset=🤖 AI 服务,https://raw.githubusercontent.com/blackmatrix7/ios_rule_script/538b8a79532c44dfbcb8e694d2f43e753c60b157/rule/Clash/Claude/Claude.list
ruleset=🤖 AI 服务,[]DOMAIN-SUFFIX,x.ai
ruleset=🤖 AI 服务,[]DOMAIN-SUFFIX,xai.com
ruleset=🤖 AI 服务,[]DOMAIN-SUFFIX,grok.com
ruleset=🤖 AI 服务,[]DOMAIN-SUFFIX,gemini.google.com
ruleset=🤖 AI 服务,[]DOMAIN-SUFFIX,aistudio.google.com
ruleset=🤖 AI 服务,[]DOMAIN-SUFFIX,copilot.microsoft.com
ruleset=🤖 AI 服务,[]DOMAIN-SUFFIX,api.githubcopilot.com
ruleset=🤖 AI 服务,[]DOMAIN-SUFFIX,perplexity.ai
ruleset=🤖 AI 服务,[]DOMAIN-SUFFIX,poe.com
ruleset=🤖 AI 服务,[]DOMAIN-SUFFIX,character.ai
ruleset=🤖 AI 服务,[]DOMAIN-SUFFIX,deepseek.com
ruleset=🤖 AI 服务,[]DOMAIN-SUFFIX,moonshot.cn
ruleset=🤖 AI 服务,[]DOMAIN-SUFFIX,yuanbao.tencent.com
ruleset=🤖 AI 服务,[]DOMAIN-SUFFIX,tongyi.aliyun.com
ruleset=🤖 AI 服务,[]DOMAIN-SUFFIX,qianwen.com
ruleset=🤖 AI 服务,[]DOMAIN-SUFFIX,doubao.com
ruleset=🤖 AI 服务,[]DOMAIN-SUFFIX,coze.cn
ruleset=📹 油管视频,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/YouTube.list
ruleset=🎥 奈飞视频,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/Netflix.list
ruleset=📲 电报消息,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Telegram.list
ruleset=🎯 全球直连,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/ChinaDomain.list
ruleset=🎯 全球直连,[]GEOIP,CN
ruleset=🐟 漏网之鱼,[]FINAL

custom_proxy_group=🚀 节点选择\`select\`[]♻️ 自动选择\`[]<%regionStrategyChain%>\`[]☑️ 手动切换\`[]DIRECT
custom_proxy_group=♻️ 自动选择\`url-test\`[]<%regionStrategyChain%>\`http://www.gstatic.com/generate_204\`300,,50
custom_proxy_group=☑️ 手动切换\`select\`.*
custom_proxy_group=🤖 AI 服务\`select\`[]🚀 节点选择\`[]♻️ 自动选择\`[]🇺🇸 美国节点\`[]🇯🇵 日本节点
custom_proxy_group=📹 油管视频\`select\`[]🚀 节点选择\`[]♻️ 自动选择\`[]DIRECT
custom_proxy_group=🎥 奈飞视频\`select\`[]🚀 节点选择\`[]♻️ 自动选择\`[]DIRECT
custom_proxy_group=📲 电报消息\`select\`[]🚀 节点选择\`[]♻️ 自动选择\`[]DIRECT
custom_proxy_group=🎯 全球直连\`select\`[]DIRECT\`[]🚀 节点选择
custom_proxy_group=🐟 漏网之鱼\`select\`[]🚀 节点选择\`[]♻️ 自动选择\`[]DIRECT

enable_rule_generator=true
overwrite_original_rules=true`,
    },
    clash_acl4ssr_full: {
        id: 'clash_acl4ssr_full',
        name: 'ACL4SSR 完整分流',
        target: 'clash',
        format: 'ini',
        description: '内置完整 ACL4SSR 分流模板，适合作为 Clash 系列的高完整度规则预设。',
        content: `[custom]
ruleset=🎯 全球直连,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/LocalAreaNetwork.list
ruleset=🛑 广告拦截,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/BanAD.list
ruleset=📲 电报消息,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Telegram.list
ruleset=🤖 AI 服务,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/OpenAi.list
ruleset=📹 油管视频,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/YouTube.list
ruleset=🎥 奈飞视频,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/Netflix.list
ruleset=🎮 游戏平台,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/Steam.list
ruleset=🚀 节点选择,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/ProxyGFWlist.list
ruleset=🎯 全球直连,[]GEOIP,CN
ruleset=🐟 漏网之鱼,[]FINAL

custom_proxy_group=🚀 节点选择\`select\`[]♻️ 自动选择\`[]🔯 故障转移\`[]<%regionStrategyChain%>\`[]☑️ 手动切换\`[]DIRECT
custom_proxy_group=☑️ 手动切换\`select\`.*
custom_proxy_group=♻️ 自动选择\`url-test\`.*\`http://www.gstatic.com/generate_204\`300,,50
custom_proxy_group=🔯 故障转移\`fallback\`.*\`http://www.gstatic.com/generate_204\`300,,50
custom_proxy_group=🤖 AI 服务\`select\`[]🚀 节点选择\`[]🔯 故障转移\`[]🇺🇸 美国节点\`[]🌍 狮城节点
custom_proxy_group=📲 电报消息\`select\`[]🚀 节点选择\`[]🇸🇬 狮城节点\`[]🇭🇰 香港节点
custom_proxy_group=📹 油管视频\`select\`[]🚀 节点选择\`[]♻️ 自动选择
custom_proxy_group=🎥 奈飞视频\`select\`[]🚀 节点选择\`[]♻️ 自动选择
custom_proxy_group=🎮 游戏平台\`select\`[]🚀 节点选择\`[]DIRECT
custom_proxy_group=🎯 全球直连\`select\`[]DIRECT
custom_proxy_group=🛑 广告拦截\`select\`[]REJECT\`[]DIRECT
custom_proxy_group=🐟 漏网之鱼\`select\`[]🚀 节点选择\`[]DIRECT

enable_rule_generator=true
overwrite_original_rules=true`,
    },
    clash_exclusive_ai: {
        id: 'clash_exclusive_ai',
        name: 'MiSub 深度 AI 开发者模板',
        target: 'clash',
        format: 'ini',
        description:
            '专为 AI 开发者优化，强化 OpenAI/Claude 路由，增加固定节点漂移保护与纯净度检测引导。',
        content: `[custom]
ruleset=🤖 AI 核心服务,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/OpenAi.list
ruleset=🤖 AI 核心服务,https://raw.githubusercontent.com/blackmatrix7/ios_rule_script/538b8a79532c44dfbcb8e694d2f43e753c60b157/rule/Clash/Claude/Claude.list
ruleset=🌍 国外媒体,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/ProxyMedia.list
ruleset=🎯 全球直连,[]GEOIP,CN
ruleset=🐟 漏网之鱼,[]FINAL

custom_proxy_group=🚀 节点选择\`select\`[]♻️ 自动选择\`[]🔯 故障转移\`[]🇺🇲 美国节点\`[]🇸🇬 狮城节点\`[]☑️ 手动切换\`[]DIRECT
custom_proxy_group=♻️ 自动选择\`url-test\`.*\`http://www.gstatic.com/generate_204\`300,,50
custom_proxy_group=🔯 故障转移\`fallback\`.*\`http://www.gstatic.com/generate_204\`300,,50
custom_proxy_group=☑️ 手动切换\`select\`.*
custom_proxy_group=🤖 AI 核心服务\`select\`[]🔯 故障转移\`[]🇺🇲 美国节点\`[]🇸🇬 狮城节点\`[]🚀 节点选择
custom_proxy_group=🌍 国外媒体\`select\`[]🚀 节点选择\`[]♻️ 自动选择\`[]DIRECT
custom_proxy_group=🎯 全球直连\`select\`[]DIRECT\`[]🚀 节点选择
custom_proxy_group=🐟 漏网之鱼\`select\`[]🚀 节点选择\`[]♻️ 自动选择\`[]DIRECT

enable_rule_generator=true
overwrite_original_rules=true`,
    },
    clash_game_optimized: {
        id: 'clash_game_optimized',
        name: 'MiSub 游戏加速竞技模板',
        target: 'clash',
        format: 'ini',
        description: '强化各平台游戏规则（Steam, Epic, Sony 等），优先选择低延迟线路。',
        content: `[custom]
ruleset=🎮 游戏平台,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/Steam.list
ruleset=🎮 游戏平台,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/Epic.list
ruleset=🎮 游戏平台,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/Sony.list
ruleset=🚀 节点选择,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/ProxyGFWlist.list
ruleset=🎯 全球直连,[]GEOIP,CN
ruleset=🐟 漏网之鱼,[]FINAL

custom_proxy_group=🚀 节点选择\`select\`[]♻️ 自动选择\`[]🎮 游戏平台\`[]☑️ 手动切换
custom_proxy_group=🎮 游戏平台\`url-test\`.*\`http://www.gstatic.com/generate_204\`300,,20
custom_proxy_group=♻️ 自动选择\`url-test\`.*\`http://www.gstatic.com/generate_204\`300,,50
custom_proxy_group=☑️ 手动切换\`select\`.*
custom_proxy_group=🎯 全球直连\`select\`[]DIRECT\`[]🚀 节点选择
custom_proxy_group=🐟 漏网之鱼\`select\`[]🚀 节点选择\`[]♻️ 自动选择\`[]DIRECT

enable_rule_generator=true
overwrite_original_rules=true`,
    },
    clash_misub_flagship_pro: {
        id: 'clash_misub_flagship_pro',
        name: '强力魔改·全能旗舰 Pro 分流',
        target: 'clash',
        format: 'ini',
        description:
            '旗舰级零泄密全场景分流：覆盖 AI 全家桶、开发者加速、流媒体细分、广告净网与多地区自动测速故障自愈。',
        content: `[custom]
ruleset=🎯 全球直连,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/LocalAreaNetwork.list
ruleset=🛑 广告净网,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/BanAD.list
ruleset=🤖 AI 核心,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/OpenAi.list
ruleset=🤖 AI 核心,https://raw.githubusercontent.com/blackmatrix7/ios_rule_script/538b8a79532c44dfbcb8e694d2f43e753c60b157/rule/Clash/Claude/Claude.list
ruleset=🤖 AI 核心,[]DOMAIN-SUFFIX,anthropic.com
ruleset=🤖 AI 核心,[]DOMAIN-SUFFIX,claude.ai
ruleset=🤖 AI 核心,[]DOMAIN-SUFFIX,gemini.google.com
ruleset=🤖 AI 核心,[]DOMAIN-SUFFIX,aistudio.google.com
ruleset=🤖 AI 核心,[]DOMAIN-SUFFIX,generativelanguage.googleapis.com
ruleset=🤖 AI 核心,[]DOMAIN-SUFFIX,x.ai
ruleset=🤖 AI 核心,[]DOMAIN-SUFFIX,grok.com
ruleset=🤖 AI 核心,[]DOMAIN-SUFFIX,perplexity.ai
ruleset=🤖 AI 核心,[]DOMAIN-SUFFIX,openrouter.ai
ruleset=🤖 AI 核心,[]DOMAIN-SUFFIX,cursor.sh
ruleset=🤖 AI 核心,[]DOMAIN-SUFFIX,cursor.com
ruleset=🤖 AI 核心,[]DOMAIN-SUFFIX,codeium.com
ruleset=🤖 AI 核心,[]DOMAIN-SUFFIX,windsurf.com
ruleset=🤖 AI 核心,[]DOMAIN-SUFFIX,copilot.microsoft.com
ruleset=🤖 AI 核心,[]DOMAIN-SUFFIX,api.githubcopilot.com
ruleset=💻 开发加速,[]DOMAIN-SUFFIX,github.com
ruleset=💻 开发加速,[]DOMAIN-SUFFIX,githubusercontent.com
ruleset=💻 开发加速,[]DOMAIN-SUFFIX,githubassets.com
ruleset=💻 开发加速,[]DOMAIN-SUFFIX,huggingface.co
ruleset=💻 开发加速,[]DOMAIN-SUFFIX,docker.io
ruleset=💻 开发加速,[]DOMAIN-SUFFIX,docker.com
ruleset=💻 开发加速,[]DOMAIN-SUFFIX,npmjs.org
ruleset=💻 开发加速,[]DOMAIN-SUFFIX,pypi.org
ruleset=📹 油管视频,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/YouTube.list
ruleset=🎥 奈飞视频,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/Netflix.list
ruleset=🎬 国际流媒体,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/ProxyMedia.list
ruleset=📲 电报消息,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Telegram.list
ruleset=🚀 节点选择,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/ProxyGFWlist.list
ruleset=🎯 全球直连,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/ChinaDomain.list
ruleset=🎯 全球直连,[]GEOIP,CN
ruleset=🐟 漏网之鱼,[]FINAL

custom_proxy_group=🚀 节点选择\`select\`[]♻️ 自动选择\`[]🔯 故障转移\`[]<%regionStrategyChain%>\`[]☑️ 手动切换\`[]DIRECT
custom_proxy_group=♻️ 自动选择\`url-test\`.*\`http://www.gstatic.com/generate_204\`300,,40
custom_proxy_group=🔯 故障转移\`fallback\`.*\`http://www.gstatic.com/generate_204\`300,,50
custom_proxy_group=☑️ 手动切换\`select\`.*
custom_proxy_group=🤖 AI 核心\`select\`[]🔯 故障转移\`[]🇺🇸 美国节点\`[]🇯🇵 日本节点\`[]🌍 狮城节点\`[]🚀 节点选择\`[]♻️ 自动选择
custom_proxy_group=💻 开发加速\`select\`[]🚀 节点选择\`[]♻️ 自动选择\`[]🔯 故障转移\`[]DIRECT
custom_proxy_group=🎬 国际流媒体\`select\`[]🚀 节点选择\`[]♻️ 自动选择\`[]<%regionStrategyChain%>\`[]DIRECT
custom_proxy_group=📹 油管视频\`select\`[]🚀 节点选择\`[]♻️ 自动选择\`[]<%regionStrategyChain%>
custom_proxy_group=🎥 奈飞视频\`select\`[]🚀 节点选择\`[]🌍 狮城节点\`[]🇯🇵 日本节点\`[]🇺🇸 美国节点\`[]♻️ 自动选择
custom_proxy_group=📲 电报消息\`select\`[]🚀 节点选择\`[]🌍 狮城节点\`[]🇭🇰 香港节点\`[]♻️ 自动选择
custom_proxy_group=🛑 广告净网\`select\`[]REJECT\`[]DIRECT
custom_proxy_group=🎯 全球直连\`select\`[]DIRECT\`[]🚀 节点选择
custom_proxy_group=🐟 漏网之鱼\`select\`[]🚀 节点选择\`[]♻️ 自动选择\`[]DIRECT

enable_rule_generator=true
overwrite_original_rules=true`,
    },
    clash_misub_low_latency: {
        id: 'clash_misub_low_latency',
        name: '强力魔改·专线极速低延迟',
        target: 'clash',
        format: 'ini',
        description:
            '针对多机场聚合与软路由优化的低容差极速选路模板（20ms 阈值自动优选），规则精悍零冗余。',
        content: `[custom]
ruleset=🎯 全球直连,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/LocalAreaNetwork.list
ruleset=🤖 AI 服务,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/OpenAi.list
ruleset=🤖 AI 服务,https://raw.githubusercontent.com/blackmatrix7/ios_rule_script/538b8a79532c44dfbcb8e694d2f43e753c60b157/rule/Clash/Claude/Claude.list
ruleset=🤖 AI 服务,[]DOMAIN-SUFFIX,gemini.google.com
ruleset=🤖 AI 服务,[]DOMAIN-SUFFIX,aistudio.google.com
ruleset=🤖 AI 服务,[]DOMAIN-SUFFIX,x.ai
ruleset=🤖 AI 服务,[]DOMAIN-SUFFIX,grok.com
ruleset=🤖 AI 服务,[]DOMAIN-SUFFIX,perplexity.ai
ruleset=🎬 流媒体,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/ProxyMedia.list
ruleset=📲 电报消息,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Telegram.list
ruleset=🚀 节点选择,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/ProxyGFWlist.list
ruleset=🎯 全球直连,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/ChinaDomain.list
ruleset=🎯 全球直连,[]GEOIP,CN
ruleset=🐟 漏网之鱼,[]FINAL

custom_proxy_group=🚀 节点选择\`select\`[]⚡ 极速自动\`[]🔯 故障转移\`[]<%regionStrategyChain%>\`[]☑️ 手动切换\`[]DIRECT
custom_proxy_group=⚡ 极速自动\`url-test\`.*\`http://www.gstatic.com/generate_204\`180,,20
custom_proxy_group=🔯 故障转移\`fallback\`.*\`http://www.gstatic.com/generate_204\`180,,30
custom_proxy_group=☑️ 手动切换\`select\`.*
custom_proxy_group=🤖 AI 服务\`select\`[]🇺🇸 美国节点\`[]🇯🇵 日本节点\`[]🌍 狮城节点\`[]🔯 故障转移\`[]🚀 节点选择
custom_proxy_group=🎬 流媒体\`select\`[]⚡ 极速自动\`[]🚀 节点选择\`[]<%regionStrategyChain%>
custom_proxy_group=📲 电报消息\`select\`[]⚡ 极速自动\`[]🚀 节点选择\`[]DIRECT
custom_proxy_group=🎯 全球直连\`select\`[]DIRECT\`[]🚀 节点选择
custom_proxy_group=🐟 漏网之鱼\`select\`[]⚡ 极速自动\`[]🚀 节点选择\`[]DIRECT

enable_rule_generator=true
overwrite_original_rules=true`,
    },
    clash_misub_ai_dev_pro: {
        id: 'clash_misub_ai_dev_pro',
        name: '强力魔改·AI 与研发生产力专版',
        target: 'clash',
        format: 'ini',
        description:
            '专为重度 AI 编程定制：独立拆分 Claude/Cursor 与 OpenAI/Gemini 组并默认避开香港锁区，加速 GitHub 与镜像源。',
        content: `[custom]
ruleset=🎯 全球直连,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/LocalAreaNetwork.list
ruleset=🤖 Claude & Cursor,https://raw.githubusercontent.com/blackmatrix7/ios_rule_script/538b8a79532c44dfbcb8e694d2f43e753c60b157/rule/Clash/Claude/Claude.list
ruleset=🤖 Claude & Cursor,[]DOMAIN-SUFFIX,anthropic.com
ruleset=🤖 Claude & Cursor,[]DOMAIN-SUFFIX,claude.ai
ruleset=🤖 Claude & Cursor,[]DOMAIN-SUFFIX,cursor.sh
ruleset=🤖 Claude & Cursor,[]DOMAIN-SUFFIX,cursor.com
ruleset=🤖 Claude & Cursor,[]DOMAIN-SUFFIX,codeium.com
ruleset=🤖 Claude & Cursor,[]DOMAIN-SUFFIX,windsurf.com
ruleset=🧠 OpenAI & Gemini,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/OpenAi.list
ruleset=🧠 OpenAI & Gemini,[]DOMAIN-SUFFIX,gemini.google.com
ruleset=🧠 OpenAI & Gemini,[]DOMAIN-SUFFIX,aistudio.google.com
ruleset=🧠 OpenAI & Gemini,[]DOMAIN-SUFFIX,generativelanguage.googleapis.com
ruleset=🧠 OpenAI & Gemini,[]DOMAIN-SUFFIX,ai.google.dev
ruleset=🧠 OpenAI & Gemini,[]DOMAIN-SUFFIX,x.ai
ruleset=🧠 OpenAI & Gemini,[]DOMAIN-SUFFIX,grok.com
ruleset=🧠 OpenAI & Gemini,[]DOMAIN-SUFFIX,perplexity.ai
ruleset=🧠 OpenAI & Gemini,[]DOMAIN-SUFFIX,openrouter.ai
ruleset=💻 研发与代码源,[]DOMAIN-SUFFIX,github.com
ruleset=💻 研发与代码源,[]DOMAIN-SUFFIX,githubusercontent.com
ruleset=💻 研发与代码源,[]DOMAIN-SUFFIX,githubcopilot.com
ruleset=💻 研发与代码源,[]DOMAIN-SUFFIX,copilot.microsoft.com
ruleset=💻 研发与代码源,[]DOMAIN-SUFFIX,huggingface.co
ruleset=💻 研发与代码源,[]DOMAIN-SUFFIX,docker.io
ruleset=💻 研发与代码源,[]DOMAIN-SUFFIX,npmjs.org
ruleset=💻 研发与代码源,[]DOMAIN-SUFFIX,pypi.org
ruleset=🎬 流媒体与社媒,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/ProxyMedia.list
ruleset=🎬 流媒体与社媒,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Telegram.list
ruleset=🚀 节点选择,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/ProxyGFWlist.list
ruleset=🎯 全球直连,https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/ChinaDomain.list
ruleset=🎯 全球直连,[]GEOIP,CN
ruleset=🐟 漏网之鱼,[]FINAL

custom_proxy_group=🚀 节点选择\`select\`[]♻️ 自动选择\`[]🔯 故障转移\`[]<%regionStrategyChain%>\`[]☑️ 手动切换\`[]DIRECT
custom_proxy_group=♻️ 自动选择\`url-test\`.*\`http://www.gstatic.com/generate_204\`300,,40
custom_proxy_group=🔯 故障转移\`fallback\`.*\`http://www.gstatic.com/generate_204\`300,,50
custom_proxy_group=☑️ 手动切换\`select\`.*
custom_proxy_group=🤖 Claude & Cursor\`select\`[]🇺🇸 美国节点\`[]🇯🇵 日本节点\`[]🌍 狮城节点\`[]🔯 故障转移\`[]🚀 节点选择
custom_proxy_group=🧠 OpenAI & Gemini\`select\`[]🇺🇸 美国节点\`[]🇯🇵 日本节点\`[]🌍 狮城节点\`[]🔯 故障转移\`[]🚀 节点选择
custom_proxy_group=💻 研发与代码源\`select\`[]🚀 节点选择\`[]♻️ 自动选择\`[]🔯 故障转移\`[]DIRECT
custom_proxy_group=🎬 流媒体与社媒\`select\`[]🚀 节点选择\`[]♻️ 自动选择\`[]<%regionStrategyChain%>
custom_proxy_group=🎯 全球直连\`select\`[]DIRECT\`[]🚀 节点选择
custom_proxy_group=🐟 漏网之鱼\`select\`[]🚀 节点选择\`[]♻️ 自动选择\`[]DIRECT

enable_rule_generator=true
overwrite_original_rules=true`,
    },
};

export function getBuiltinTemplate(templateId) {
    return BUILTIN_TEMPLATE_REGISTRY[templateId] || null;
}
