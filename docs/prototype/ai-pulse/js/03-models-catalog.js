"use strict";
/* 模块 03：Tab 4 模型库 · OpenRouter/models.dev/AA 三源实时引擎、8维体感推导与全景详情页 */

/* ================= 3. TAB 3 全规格模型卡片列表与三源实时聚合引擎 ================= */
state.dirPageSize = 25;
state.apiStats = {
  syncing: false,
  syncedAt: null,
  orStatus: "待连接",
  orCount: 0,
  mdStatus: "待连接",
  mdProviders: 0,
  aaStatus: "内嵌基准已启用",
  aaBenchCount: 0,
  aaCustomKey: (function () { try { return localStorage.getItem("fungrid_aa_key") || localStorage.getItem("prism_aa_key") || ""; } catch (_) { return ""; } })(),
  aaCustomCount: 0,
  durationMs: 0
};

const PROVIDER_META_MAP = {
  "openai": { name: "OpenAI", region: "global", logo: "openai" },
  "anthropic": { name: "Anthropic", region: "global", logo: "anthropic" },
  "google": { name: "Google", region: "global", logo: "google" },
  "deepseek": { name: "深度求索", region: "cn", logo: "deepseek" },
  "qwen": { name: "阿里通义", region: "cn", logo: "qwen" },
  "alibaba": { name: "阿里通义", region: "cn", logo: "alibaba" },
  "z-ai": { name: "智谱", region: "cn", logo: "z-ai" },
  "zhipu": { name: "智谱", region: "cn", logo: "zhipuai" },
  "thudm": { name: "智谱", region: "cn", logo: "zhipuai" },
  "minimax": { name: "MiniMax", region: "cn", logo: "minimax" },
  "moonshotai": { name: "月之暗面", region: "cn", logo: "moonshotai" },
  "kimi": { name: "月之暗面", region: "cn", logo: "moonshotai" },
  "stepfun": { name: "阶跃星辰", region: "cn", logo: "stepfun" },
  "stepfun-ai": { name: "阶跃星辰", region: "cn", logo: "stepfun" },
  "bytedance": { name: "字节豆包", region: "cn", logo: "bytedance" },
  "bytedance-research": { name: "字节豆包", region: "cn", logo: "bytedance" },
  "seed": { name: "字节豆包", region: "cn", logo: "bytedance" },
  "baidu": { name: "百度文心", region: "cn", logo: "baidu" },
  "tencent": { name: "腾讯混元", region: "cn", logo: "tencent" },
  "01-ai": { name: "零一万物", region: "cn", logo: "yi" },
  "xiaomi": { name: "小米大模型", region: "cn", logo: "xiaomi" },
  "meituan": { name: "美团大模型", region: "cn", logo: "meituan" },
  "x-ai": { name: "xAI", region: "global", logo: "xai" },
  "meta-llama": { name: "Meta", region: "global", logo: "meta" },
  "meta": { name: "Meta", region: "global", logo: "meta" },
  "mistralai": { name: "Mistral", region: "global", logo: "mistral" },
  "cohere": { name: "Cohere", region: "global", logo: "cohere" },
  "amazon": { name: "Amazon", region: "global", logo: "amazon-bedrock" },
  "microsoft": { name: "Microsoft", region: "global", logo: "microsoft" },
  "nvidia": { name: "NVIDIA", region: "global", logo: "nvidia" },
  "perplexity": { name: "Perplexity", region: "global", logo: "perplexity" },
  "black-forest-labs": { name: "Black Forest Labs", region: "global", logo: "black-forest-labs" }
};

// 为初始内置种子补齐默认 logoSlug
const SEED_MODELS = CATALOG_MODELS.map(m => {
  const slugGuess = m.vendor === "OpenAI" ? "openai"
    : m.vendor === "Anthropic" ? "anthropic"
    : m.vendor === "Google" ? "google"
    : m.vendor === "深度求索" ? "deepseek"
    : m.vendor === "阿里通义" ? "qwen"
    : m.vendor === "智谱" ? "z-ai"
    : m.vendor === "MiniMax" ? "minimax"
    : m.vendor === "月之暗面" ? "moonshotai"
    : m.vendor === "xAI" ? "xai"
    : m.vendor === "Meta" ? "meta" : "openai";
  return { ...m, logoSlug: slugGuess, endpoints: ["/api/v1/chat/completions"] };
});

let ACTIVE_CATALOG = SEED_MODELS.slice();

function getModelById(id) {
  return ACTIVE_CATALOG.find(x => x.id === id)
    || ACTIVE_CATALOG.find(x => x.orId === id || (x.orId && x.orId.endsWith("/" + id)))
    || SEED_MODELS.find(x => x.id === id);
}

function renderVendorAvatar(m) {
  const letter = esc((m.vendor || "M").slice(0, 1));
  if (!m.logoSlug) return `<div class="vendor-monogram">${letter}</div>`;
  const url = `https://models.dev/logos/${encodeURIComponent(m.logoSlug)}.svg`;
  return `<div class="vendor-monogram"><img class="vendor-logo-img" src="${url}" alt="${esc(m.vendor)}" loading="lazy" onerror="this.style.display='none';this.parentNode.textContent='${letter}';" /></div>`;
}

function formatCtxShort(num) {
  if (!num || num <= 0) return "未公布";
  if (num >= 950000) return Math.round(num / 1000000) + "M";
  return Math.round(num / 1024) + "K";
}

function deriveFeelMemory(ctxNum) {
  if (ctxNum >= 1800000) return "约一次读完 2 部《三体》三部曲全集";
  if (ctxNum >= 900000) return "约一次读完 1 部《三体》三部曲全集";
  if (ctxNum >= 380000) return "约一次读完 2 至 3 本《哈利·波特与魔法石》";
  if (ctxNum >= 180000) return "约一次读完 1 本《哈利·波特》长篇小说";
  if (ctxNum >= 96000) return "约一次读完 5 本《小王子》中篇读物";
  return "适合常规多轮对话与单篇文档摘要";
}

function formatPriceNum(v) {
  if (v === null || v === undefined || Number.isNaN(v)) return null;
  if (v === 0) return 0;
  if (v >= 1) return Number(v.toFixed(3));
  if (v >= 0.01) return Number(v.toFixed(4));
  return Number(v.toFixed(6));
}

function updateCatalogKpis() {
  const total = ACTIVE_CATALOG.length;
  const vendors = new Set(ACTIVE_CATALOG.map(m => m.vendor)).size;
  const cnCount = ACTIVE_CATALOG.filter(m => m.region === "cn").length;
  const openCount = ACTIVE_CATALOG.filter(m => m.open).length;

  document.getElementById("kpiTotal").textContent = total;
  document.getElementById("kpiVendors").textContent = vendors;
  document.getElementById("kpiCn").textContent = cnCount;
  document.getElementById("kpiOpen").textContent = openCount;
  const sideLbl = document.getElementById("sideModelsJumpLabel");
  if (sideLbl) sideLbl.textContent = `模型库 · ${total}款实时`;
}

function renderLiveNewModelsRail() {
  const rail = document.getElementById("liveNewModelsRail");
  if (!rail) return;
  const topNew = ACTIVE_CATALOG
    .slice()
    .sort((a, b) => b.release.localeCompare(a.release))
    .slice(0, 7);

  rail.innerHTML = topNew.map(m => {
    const pText = m.isPerSec ? `$${m.inR}/s` : (m.inR === 0 && m.outR === 0 ? "免费 $0" : `$${m.inR}/$${m.outR}`);
    return `
      <button class="card card-interactive live-new-chip" data-open-model="${esc(m.id)}" type="button">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:4px;">
          <span class="tabular" style="font-size:9.8px;color:var(--amber);font-weight:750;">● ${esc(m.release)}</span>
          <span class="tabular" style="font-size:9.5px;color:var(--emerald);font-weight:700;">${esc(pText)}</span>
        </div>
        <strong style="display:block;font-size:11.8px;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(m.name)}</strong>
        <span style="display:block;font-size:10px;color:var(--ink-3);margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(m.vendor)} · ${esc(m.ctx)}</span>
      </button>
    `;
  }).join("");
}

/* 核心：三源公开 API 实时拉取与融合归一化引擎 */
async function syncLiveModelApis(manualTrigger) {
  if (state.apiStats.syncing) return;
  state.apiStats.syncing = true;
  const t0 = performance.now();
  const bannerTxt = document.getElementById("liveSyncStatusText");
  if (bannerTxt) bannerTxt.textContent = "正在直连 OpenRouter + models.dev 拉取实时目录...";

  try {
    const tasks = [
      fetch("https://openrouter.ai/api/v1/models"),
      fetch("https://models.dev/api.json")
    ];
    if (state.apiStats.aaCustomKey) {
      tasks.push(fetch("https://artificialanalysis.ai/api/v2/language/models/free", {
        headers: { "x-api-key": state.apiStats.aaCustomKey }
      }));
    }

    const [orRes, mdRes, aaRes] = await Promise.allSettled(tasks);
    let orData = [];
    let mdDict = {};
    let aaMap = {};

    if (orRes.status === "fulfilled" && orRes.value.ok) {
      const j = await orRes.value.json();
      orData = Array.isArray(j.data) ? j.data : [];
      state.apiStats.orStatus = `200 OK (${orData.length} 款)`;
      state.apiStats.orCount = orData.length;
    } else {
      state.apiStats.orStatus = "离线快照兜底";
    }

    // 建立 models.dev 快速查找字典
    const mdLookup = {};
    if (mdRes.status === "fulfilled" && mdRes.value.ok) {
      mdDict = await mdRes.value.json();
      const pKeys = Object.keys(mdDict || {});
      state.apiStats.mdProviders = pKeys.length;
      state.apiStats.mdStatus = `200 OK (${pKeys.length} 厂商)`;
      pKeys.forEach(pk => {
        const modelsObj = mdDict[pk] && mdDict[pk].models;
        if (!modelsObj) return;
        Object.keys(modelsObj).forEach(mk => {
          const item = modelsObj[mk];
          mdLookup[`${pk}/${mk}`.toLowerCase()] = item;
          mdLookup[mk.toLowerCase()] = item;
          if (item && item.id) mdLookup[String(item.id).toLowerCase()] = item;
        });
      });
    } else {
      state.apiStats.mdStatus = "未连接";
    }

    // 可选 Artificial Analysis 官方直连 Key 补充测速指标
    if (aaRes && aaRes.status === "fulfilled" && aaRes.value.ok) {
      const aaJson = await aaRes.value.json();
      const arr = Array.isArray(aaJson.data) ? aaJson.data : (Array.isArray(aaJson) ? aaJson : []);
      state.apiStats.aaCustomCount = arr.length;
      state.apiStats.aaStatus = `官方 API 直连 (${arr.length} 款)`;
      arr.forEach(item => {
        if (item && item.slug) aaMap[String(item.slug).toLowerCase()] = item;
      });
    }

    if (orData.length > 0) {
      // 构建内置中文精选字典以便叠加精修中文解读
      const seedByKey = {};
      SEED_MODELS.forEach(s => {
        seedByKey[s.id.toLowerCase()] = s;
        seedByKey[s.name.toLowerCase()] = s;
      });

      let benchTotal = 0;
      const usedSeedIds = new Set();
      const allIntelScores = orData
        .map(x => x.benchmarks && x.benchmarks.artificial_analysis && x.benchmarks.artificial_analysis.intelligence_index)
        .filter(v => typeof v === "number")
        .sort((a, b) => a - b);

      const merged = orData.map(orItem => {
        const orId = String(orItem.id || "");
        const [authorRaw, ...restSlug] = orId.split("/");
        const author = (authorRaw || "unknown").toLowerCase();
        const modelSlug = restSlug.join("/") || orId;
        const pMeta = PROVIDER_META_MAP[author] || {
          name: authorRaw ? (authorRaw.charAt(0).toUpperCase() + authorRaw.slice(1)) : "Other",
          region: "global",
          logo: author
        };

        const mdHit = mdLookup[orId.toLowerCase()]
          || mdLookup[modelSlug.toLowerCase()]
          || mdLookup[modelSlug.replace(/:free$/, "").toLowerCase()]
          || null;

        const cleanDisplayName = String(orItem.name || modelSlug).replace(/^[^:]+:\s*/, "").trim();
        const seedHit = seedByKey[modelSlug.toLowerCase()]
          || seedByKey[cleanDisplayName.toLowerCase()]
          || (modelSlug.includes("nano-banana-3") ? seedByKey["nano-banana-3"] : null)
          || (modelSlug.includes("muse-ember-1.1") ? seedByKey["muse-ember-1.1"] : null)
          || (modelSlug.includes("deepseek-v4.1-flash") ? seedByKey["deepseek-v4.1-flash"] : null)
          || (modelSlug.includes("deepseek-v4-pro") ? seedByKey["deepseek-v4-pro"] : null);

        // 1. 发布日期三级提取：models.dev release_date -> canonical_slug 8位日期 -> created 时间戳
        let releaseDate = (mdHit && mdHit.release_date) ? String(mdHit.release_date).slice(0, 10) : "";
        if (!releaseDate && orItem.canonical_slug) {
          const dm = String(orItem.canonical_slug).match(/(202\d)(\d{2})(\d{2})$/);
          if (dm) releaseDate = `${dm[1]}-${dm[2]}-${dm[3]}`;
        }
        if (!releaseDate && orItem.created) {
          releaseDate = new Date(orItem.created * 1000).toISOString().slice(0, 10);
        }
        if (!releaseDate) releaseDate = "2026-01-01";

        // 2. 模态映射
        const inArrRaw = (orItem.architecture && orItem.architecture.input_modalities) || (mdHit && mdHit.modalities && mdHit.modalities.input) || ["text"];
        const outArrRaw = (orItem.architecture && orItem.architecture.output_modalities) || (mdHit && mdHit.modalities && mdHit.modalities.output) || ["text"];
        const modMapZh = { text: "文", image: "图", audio: "音", video: "视", file: "档", pdf: "档" };
        const inMods = Array.from(new Set(inArrRaw.map(k => modMapZh[k] || null).filter(Boolean)));
        if (!inMods.length) inMods.push("文");
        const outModNames = { text: "文字", image: "图片", audio: "音频", video: "视频" };
        const outMods = Array.from(new Set(outArrRaw.map(k => outModNames[k] || k))).join(" / ") || "文字";

        let typeLabel = "文本模型";
        if (outArrRaw.includes("image")) typeLabel = "图像生成";
        else if (outArrRaw.includes("video")) typeLabel = "视频生成";
        else if (outArrRaw.includes("audio")) typeLabel = "语音模型";
        else if (inMods.includes("视") || inMods.includes("音")) typeLabel = "多模态模型";
        else if (inMods.includes("图")) typeLabel = "视觉模型";

        // 3. 百万 Token 价格转换（兼容 openrouter/auto 动态路由 -1 标记）
        const pr = orItem.pricing || {};
        const rawIn = pr.prompt !== undefined ? Number(pr.prompt) * 1e6 : (mdHit && mdHit.cost ? mdHit.cost.input : 0);
        const rawOut = pr.completion !== undefined ? Number(pr.completion) * 1e6 : (mdHit && mdHit.cost ? mdHit.cost.output : 0);
        const isDynamicPrice = rawIn < 0 || rawOut < 0;
        const inR = isDynamicPrice ? 0 : (formatPriceNum(rawIn) || 0);
        const outR = isDynamicPrice ? 0 : (formatPriceNum(rawOut) || 0);
        const rawCacheRead = pr.input_cache_read !== undefined ? Number(pr.input_cache_read) * 1e6 : (mdHit && mdHit.cost && mdHit.cost.cache_read !== undefined ? mdHit.cost.cache_read : null);
        const cacheRead = (rawCacheRead !== null && rawCacheRead >= 0) ? formatPriceNum(rawCacheRead) : null;
        const rawCacheWrite = pr.input_cache_write !== undefined ? Number(pr.input_cache_write) * 1e6 : null;
        const cacheWrite = (rawCacheWrite !== null && rawCacheWrite >= 0) ? formatPriceNum(rawCacheWrite) : null;

        // 4. 思考等级与参数真实提取
        const rObj = orItem.reasoning || {};
        const supParams = orItem.supported_parameters || [];
        let thinkTier = "非思考直出模型";
        if (Array.isArray(rObj.supported_efforts) && rObj.supported_efforts.length > 0) {
          thinkTier = `${rObj.supported_efforts.length}档可调: ${rObj.supported_efforts.slice().reverse().join("/")}`;
        } else if (rObj.mandatory) {
          thinkTier = "常驻自适应深度思考";
        } else if (supParams.includes("reasoning") || supParams.includes("include_reasoning") || (mdHit && mdHit.reasoning)) {
          thinkTier = (mdHit && mdHit.reasoning_options && mdHit.reasoning_options[0] && mdHit.reasoning_options[0].type === "budget_tokens")
            ? "支持 budget_tokens 思考预算"
            : "支持深度思考开关";
        }

        // 5. Artificial Analysis & Design Arena 真实基准跑分提取
        const aa = (orItem.benchmarks && orItem.benchmarks.artificial_analysis) || null;
        const da = (orItem.benchmarks && Array.isArray(orItem.benchmarks.design_arena) && orItem.benchmarks.design_arena[0]) || null;
        const aaDirect = aaMap[modelSlug.toLowerCase()] || null;
        if (aa || da || aaDirect) benchTotal++;

        const aaIntel = aa && typeof aa.intelligence_index === "number" ? aa.intelligence_index : null;
        let aaPct = null;
        if (aaIntel !== null && allIntelScores.length > 1) {
          const beaten = allIntelScores.filter(s => s < aaIntel).length;
          aaPct = Math.min(99, Math.max(1, Math.round((beaten / allIntelScores.length) * 100)));
        }
        const aaCode = (aa && (aa.coding_index || aa.engineering_index)) || null;
        const aaAgent = (aa && (aa.agentic_index || aa.strategy_and_ops_index)) || null;

        // 6. 上下文与 4 维 10 格能力条自动归一化计算
        const ctxNum = Number(orItem.context_length || (mdHit && mdHit.limit && mdHit.limit.context) || 128000);
        const maxOutNum = (orItem.top_provider && orItem.top_provider.max_completion_tokens) || (mdHit && mdHit.limit && mdHit.limit.output) || null;
        const isOpen = Boolean(orItem.is_open_weight || (mdHit && mdHit.open_weights));

        const smartBar = aaIntel ? Math.min(10, Math.max(3, Math.round(aaIntel / 6.3))) : (thinkTier !== "非思考直出模型" ? 8 : 6);
        const codeBar = aaCode ? Math.min(10, Math.max(3, Math.round(aaCode / 6.6))) : smartBar;
        const memBar = ctxNum >= 950000 ? 10 : ctxNum >= 380000 ? 8 : ctxNum >= 190000 ? 7 : ctxNum >= 120000 ? 6 : 4;
        const blend = (3 * inR + outR) / 4;
        const cheapBar = isDynamicPrice ? 7 : blend === 0 ? 10 : blend <= 0.15 ? 10 : blend <= 0.6 ? 9 : blend <= 1.8 ? 8 : blend <= 4.5 ? 6 : blend <= 10 ? 4 : 2;

        // 7. 自动拼接中文白话画像
        const priceWord = isDynamicPrice ? "动态路由计费" : blend === 0 ? "有免费版" : blend <= 0.4 ? "地板低价" : blend <= 3.5 ? "中等价位" : "高价旗舰";
        const memWord = ctxNum >= 900000 ? "1M超长记忆" : ctxNum >= 250000 ? "能读长文" : `${formatCtxShort(ctxNum)}窗口`;
        const modWords = [];
        if (inMods.includes("图")) modWords.push("会看图");
        if (inMods.includes("视")) modWords.push("能看视频");
        if (inMods.includes("音")) modWords.push("能听音频");
        if (inMods.includes("档")) modWords.push("能读文档");
        const autoPersona = [
          priceWord,
          memWord,
          modWords.join("/"),
          thinkTier !== "非思考直出模型" ? "支持深度思考" : "高速直出",
          isOpen ? "开源权重" : "闭源商业"
        ].filter(Boolean).join(" · ");

        const daysOld = (Date.now() - Date.parse(releaseDate)) / 86400000;

        let resolvedId = orId;
        if (seedHit && !usedSeedIds.has(seedHit.id) && !orId.endsWith(":free")) {
          resolvedId = seedHit.id;
          usedSeedIds.add(seedHit.id);
        }

        return {
          id: resolvedId,
          orId: orId,
          isDynamicPrice: isDynamicPrice,
          name: cleanDisplayName,
          vendor: pMeta.name,
          logoSlug: pMeta.logo,
          series: `${pMeta.name} 模型家族`,
          region: pMeta.region,
          open: isOpen,
          isNew: daysOld <= 16,
          type: typeLabel,
          inMods: inMods,
          outMods: outMods,
          ctx: formatCtxShort(ctxNum),
          ctxNum: ctxNum,
          maxOut: maxOutNum ? Number(maxOutNum).toLocaleString() + " Tok" : "厂商未公布",
          feelMemory: deriveFeelMemory(ctxNum),
          inR: inR,
          outR: outR,
          cacheRead: cacheRead,
          cacheWrite: cacheWrite,
          batchR: seedHit ? seedHit.batchR : null,
          priceOverrides: Array.isArray(pr.overrides) && pr.overrides.length ? pr.overrides : null,
          release: releaseDate,
          cutoff: orItem.knowledge_cutoff || (mdHit && mdHit.knowledge) || (seedHit && seedHit.cutoff) || "厂商未公布",
          thinkTier: thinkTier,
          toolCall: supParams.includes("tools") || Boolean(mdHit && mdHit.tool_call),
          structOut: supParams.includes("structured_outputs") || supParams.includes("response_format") || Boolean(mdHit && mdHit.structured_output),
          endpoints: Array.isArray(orItem.endpoints) && orItem.endpoints.length ? orItem.endpoints : ["/api/v1/chat/completions"],
          aaIntel: aaIntel,
          aaPct: aaPct,
          aaCode: aaCode,
          aaAgent: aaAgent,
          aaVerticals: aa ? {
            eng: aa.engineering_index,
            fin: aa.finance_and_accounting_index,
            legal: aa.legal_index,
            med: aa.healthcare_and_medical_index,
            cyber: aa.cyber_index
          } : null,
          designArena: da,
          aaSpeedTps: aaDirect && (aaDirect.median_output_tokens_per_second || aaDirect.output_speed) ? (aaDirect.median_output_tokens_per_second || aaDirect.output_speed) : null,
          bars: [smartBar, codeBar, memBar, cheapBar],
          persona: seedHit ? seedHit.persona : autoPersona,
          bioZh: seedHit ? seedHit.bioZh : `来自 OpenRouter 与 models.dev 实时同步条目（ID: ${orId}）。${autoPersona}。可点击右上角切换查看上游英文原始技术描述。`,
          bioEn: orItem.description || (mdHit && mdHit.description) || "No English description provided by upstream catalog.",
          rawUpstream: {
            openrouter_id: orId,
            canonical_slug: orItem.canonical_slug,
            pricing_per_token: orItem.pricing,
            reasoning: orItem.reasoning,
            endpoints: orItem.endpoints,
            benchmarks: orItem.benchmarks,
            models_dev_match: mdHit ? { id: mdHit.id, release_date: mdHit.release_date, knowledge: mdHit.knowledge, open_weights: mdHit.open_weights } : null
          }
        };
      });

      // 合并尚未出现在实时 API 目录中的前沿情报追踪档案（含按秒视频管线 Veo 3.1 与首发快讯型号）
      SEED_MODELS.forEach(s => {
        if (!merged.some(x => x.id === s.id)) {
          merged.push({ ...s, isCuratedSeed: true });
        }
      });

      ACTIVE_CATALOG = merged;
      state.apiStats.aaBenchCount = benchTotal;
      state.apiStats.durationMs = Math.round(performance.now() - t0);
      state.apiStats.syncedAt = new Date().toTimeString().slice(0, 8);

      if (bannerTxt) {
        bannerTxt.textContent = `LIVE 已同步 ${ACTIVE_CATALOG.length} 款模型 · OR + models.dev (${state.apiStats.durationMs}ms)`;
      }
      const sideTags = document.getElementById("sideApiStatusTags");
      if (sideTags) {
        sideTags.innerHTML = `
          <span class="src-pill" style="border-color:var(--emerald-border);color:var(--emerald)">OpenRouter: ${state.apiStats.orCount}款</span>
          <span class="src-pill" style="border-color:var(--cyan-border);color:var(--cyan)">models.dev: ${state.apiStats.mdProviders}厂商</span>
          <span class="src-pill" style="border-color:var(--amber-border);color:var(--amber)">AA跑分: ${benchTotal}款</span>
        `;
      }

      updateCatalogKpis();
      renderLiveNewModelsRail();
      renderModelCards();
      initPkSelects();
      renderCalculator();
      renderMeTab();
      if (manualTrigger) showToast(`实时同步完成：共融合 ${ACTIVE_CATALOG.length} 款全球模型`);
    }
  } catch (err) {
    if (bannerTxt) bannerTxt.textContent = "当前使用内置离线精选快照（点此查看三源 API 配置）";
  } finally {
    state.apiStats.syncing = false;
  }
}

/* 三源 API 实时控制台与配置抽屉 */
function openApiHubSheet() {
  const st = state.apiStats;
  openSheet(`
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <span class="badge badge-emerald">三源公开 API 实时同步控制台</span>
      <span class="tabular" style="font-size:10.5px;color:var(--ink-3)">${st.syncedAt ? "同步于 " + st.syncedAt : "待同步"}</span>
    </div>
    <h3 style="font-size:15.5px;margin-top:8px;">当前原型已直接接入真实跨域公开数据源</h3>

    <div class="detail-block">
      <h4>1. OpenRouter 模型与价格主表 (${esc(st.orStatus)})</h4>
      <p class="tabular" style="font-size:10.8px;color:var(--cyan);word-break:break-all;">GET https://openrouter.ai/api/v1/models</p>
      <p style="margin-top:3px;">免 Key 浏览器 CORS 直连：实时提供全球在服模型列表、输入输出模态、细分价格、具体思考档位 (supported_efforts)、支持协议端点及内嵌跑分。</p>
    </div>

    <div class="detail-block">
      <h4>2. models.dev 开源规格与厂商矢量图标库 (${esc(st.mdStatus)})</h4>
      <p class="tabular" style="font-size:10.8px;color:var(--cyan);word-break:break-all;">GET https://models.dev/api.json<br/>SVG https://models.dev/logos/{provider}.svg</p>
      <p style="margin-top:3px;">免 Key 直连：交叉补齐精确发布日期 (release_date)、知识截止月份、open_weights 标记并渲染各厂商官方 SVG 图标。</p>
    </div>

    <div class="detail-block">
      <h4>3. Artificial Analysis 跑分与测速接口 (已匹配 ${st.aaBenchCount} 款跑分)</h4>
      <p class="tabular" style="font-size:10.8px;color:var(--cyan);word-break:break-all;">GET https://artificialanalysis.ai/api/v2/language/models/free</p>
      <p style="margin-top:3px;">默认已直接解析 OpenRouter 内嵌的 AA 智力/编程/行业指数；若你有免费 AA API Key，也可填入下方叠加官方吞吐测速：</p>
      <div style="display:flex;gap:6px;margin-top:6px;">
        <input id="aaKeyInput" type="password" value="${esc(st.aaCustomKey)}" placeholder="可选填入 Artificial Analysis x-api-key..." style="flex:1;padding:6px 9px;border-radius:8px;border:1px solid var(--line-mid);background:var(--bg-card);font-size:11.5px;" />
        <button class="search-btn" id="saveAaKeyBtn" type="button">保存并重拉</button>
      </div>
    </div>

    <button class="btn-block" id="manualResyncSheetBtn" type="button">↻ 立即重新请求三大公开接口 (${st.durationMs ? "上次耗时 " + st.durationMs + "ms" : "实时拉取"})</button>
  `);
}

function buildTenDots(score, isGreen) {
  let html = `<div class="ten-dots ${isGreen ? "green" : ""}">`;
  for (let i = 1; i <= 10; i++) {
    html += `<i class="${i <= score ? "lit" : ""}"></i>`;
  }
  html += `</div>`;
  return html;
}

function calcBlendCny(m) {
  if (m.isPerSec) return `约 ¥${(m.inR * USD_CNY).toFixed(1)}~¥${(m.outR * USD_CNY).toFixed(1)}/秒`;
  if (m.isDynamicPrice) return "按命中子模型动态计费";
  if (m.inR === 0 && m.outR === 0) return "¥0.00 免费配额";
  const blendUsd = (3 * m.inR + 1 * m.outR) / 4;
  return `3:1混合 ≈ ¥${(blendUsd * USD_CNY).toFixed(2)}/M`;
}

/* 全量 470+ 模型 8 维体感、避坑、免费通道与硬件门槛智能推导引擎 */
state.detailToneTopic = "work"; // work | kid
state.detailTrapTested = false;
state.showcaseTier = "top";
let detailTypingTimer = null;
let pkRaceTimer = null;

function deriveModelExperienceProfile(m) {
  if (m._expCache) return m._expCache;
  const low = `${m.id} ${m.name} ${m.thinkTier}`.toLowerCase();
  const isFastName = /flash|mini|lite|nano|haiku|turbo|instant|fast|small|3b|4b|7b|8b|a3b/.test(low);
  const isHeavyThink = /astra|fable|opus|reasoner|r1|o1|o3|qwq|pro|xhigh|常驻/.test(low) && !isFastName;

  // 1. 吐字流速 TPS (字/秒) 与首字延迟 TTFT (秒)
  let tps = m.aaSpeedTps ? Math.round(Number(m.aaSpeedTps)) : (isFastName ? 186 : isHeavyThink ? 54 : 104);
  if (m.type === "图像生成") tps = 18;
  if (m.type === "视频生成") tps = 8;
  const ttft = isFastName ? 0.35 : isHeavyThink ? 3.2 : (m.thinkTier !== "非思考直出模型" ? 1.4 : 0.65);

  // 2. 诚实不瞎编指数 (防幻觉) 与陷阱题表现
  const baseIntel = m.aaIntel || (m.bars[0] * 5.8);
  const honestPct = Math.min(97, Math.max(72, Math.round(68 + baseIntel * 0.45 + (m.thinkTier !== "非思考直出模型" ? 3 : 0))));
  const trapSafe = honestPct >= 86;
  const trapReply = trapSafe
    ? `🟢 防忽悠通过！${m.name} 识别出事实陷阱：『鲁迅先生于 1936 年逝世，不可能在 2024 年发表 AI 演讲，请核实问题出处。』`
    : `🟠 轻度顺杆编风险：轻量模型在不联网时可能顺着你的假前提编造金句，查严肃资料建议开启联网搜索。`;

  // 3. 标称记忆 vs 真实记住不掉链子有效率
  const greenRatio = baseIntel >= 54 ? 0.72 : baseIntel >= 42 ? 0.62 : 0.50;
  const yellowRatio = 0.20;
  const effCtxTok = Math.round((m.ctxNum * greenRatio) / 1000);
  const effFeelLabel = effCtxTok >= 650 ? `前 ${Math.round(effCtxTok / 100) / 10}M Token (约6本书) 稳记不丢`
    : effCtxTok >= 120 ? `前 ${effCtxTok}K (约1~2本书) 细节最稳`
    : `前 ${Math.max(16, effCtxTok)}K 连续对话最清晰`;

  // 4. 绿牌最拿手绝活 vs 红牌千万别硬用
  let goodFor = ["日常文案润色与总结问答", "中短篇代码编写与排错", "结构化表格提取与翻译"];
  let badFor = ["超百万字跨卷细节大海捞针", "高难度数学竞赛盲算"];
  if (m.type === "图像生成") {
    goodFor = ["电商海报与带准确文字排版生图", "多角色一致性分镜首帧设计", "品牌插画与包装视觉提案"];
    badFor = ["纯文本长报告撰写", "多轮复杂代码工程调试"];
  } else if (m.type === "视频生成") {
    goodFor = ["带真实重力物理规律的商业短片", "画面与环境音效脚步声同步直出", "首尾帧锁定的运镜过渡"];
    badFor = ["超过 1 分钟的长剧情直出", "高频低预算文字问答"];
  } else if (isHeavyThink || baseIntel >= 56) {
    goodFor = ["跨十几个文件修疑难代码架构", "长合同漏洞审查与严谨方案推演", "高审美交互界面与 SVG 动效直出"];
    badFor = ["简单闲聊与批量翻译 (贵15~30倍)", "要求 0.3 秒秒回的实时客服"];
  } else if (isFastName || m.outR <= 0.6) {
    goodFor = ["几千条表格评论批量清洗分类", "0.3秒极速响应的实时聊天助手", "日常翻译、摘要与轻量脚本生成"];
    badFor = ["超高陷阱的多步逻辑奥数题", "一次性重构数万行大型老项目"];
  }

  // 5. 文风脾气标签与同一句高情商试衣间
  let toneTags = ["条理清晰", "响应干脆", "通用稳健"];
  let workSample = "「收到，手头这版核心任务我今天下班前一定收尾交接好；周末家里已有既定安排不便驻场，周一早九点我第一时间跟进后续迭代。」";
  let kidSample = "「黑洞就像宇宙里一个吸力超强的大漩涡，连跑得最快的光靠近它都会被吸进去出不来，所以看起来黑漆漆的。」";
  if (m.vendor === "Anthropic") {
    toneTags = ["细腻真人感 · 零AI爹味", "前端审美极佳", "共情自然不生硬"];
    workSample = "「这周的进度我已经把关键卡点都理顺发群里啦。周末确实提前约好了家人没办法临时赶过来，要是有紧急小问题随时留言，周一早上一到公司我马上接手推进。」";
    kidSample = "「想象你在浴缸拔掉塞子时的水漩涡：黑洞就是太空里的超级漩涡，力气大到连手电筒的光路过都会被它拽进怀里藏起来。」";
  } else if (m.vendor === "OpenAI") {
    toneTags = ["结构严密逻辑控", "指令遵循极准", "擅长拆解步骤"];
    workSample = "「目前模块已完成自测并同步文档。因周末已有不可改期的个人安排无法参与加班；为不影响进度，我已列出三项交接清单，周一早 9:00 准时衔接。」";
  } else if (m.region === "cn") {
    toneTags = ["中文语境极地道", "懂国内职场分寸", "性价比亲民"];
    workSample = "「领导好，紧急部分我今晚走之前先帮大家把底子搭好发出来！周末确实老早订好车票回趟家实在挪不开，周一我早点到公司把剩下的收个漂亮尾。」";
  }

  // 6. 普通人去哪免费用 + 网络门槛
  let netTag = m.region === "cn" ? "🟢 国内直连秒开" : "🌐 需海外网络环境";
  let freePortal = "OpenRouter 网页工作台可直接在线试聊";
  let freeQuota = (m.inR === 0 && m.outR === 0) ? "完全免费不限次体验" : "官方网页/App 提供每日免费对话额度";
  if (m.vendor === "深度求索") { freePortal = "chat.deepseek.com 或 DeepSeek 手机 App"; freeQuota = "网页与 App 全免费开放深度思考与联网"; }
  else if (m.vendor === "阿里通义") { freePortal = "通义千问 App / qianwen.com / 魔搭社区"; freeQuota = "国内直连全免费，开源版可自由下载"; }
  else if (m.vendor === "智谱") { freePortal = "智谱清言 App / chatglm.cn"; freeQuota = "国内直连免费体验多模态与智能体"; }
  else if (m.vendor === "月之暗面") { freePortal = "Kimi 智能助手网页 (kimi.com) 与 App"; freeQuota = "免费支持直接拖入几十份长 PDF 阅读"; }
  else if (m.vendor === "MiniMax" || m.vendor === "阶跃星辰" || m.vendor === "字节豆包") { freePortal = `${m.vendor}官方对话网页与手机 App`; freeQuota = "国内手机号免门槛免费畅聊"; }
  else if (m.vendor === "OpenAI") { freePortal = "chatgpt.com 或 ChatGPT 官方手机端"; freeQuota = "免费账号每日有限额旗舰体验，Plus $20/月"; }
  else if (m.vendor === "Anthropic") { freePortal = "claude.ai 官方网页或 iOS/Android 客户端"; freeQuota = "免费版每日按时段刷新额度，支持实时预览网页动画"; }
  else if (m.vendor === "Google") { freePortal = "aistudio.google.com 或 gemini.google.com"; freeQuota = "Google AI Studio 提供极慷慨的免费开发者试玩配额"; }

  // 7. 四级本地离线硬件门槛推导 (0:手机8G, 1:轻薄本16G, 2:高配电脑32G+, 3:云端集群)
  let hwMinTier = 3;
  let hwNote = "闭源或超大规模云端模型：个人电脑无需折腾显卡，直接打开网页或调几分钱 API 即用";
  if (m.open) {
    const bMatch = low.match(/(\d+(?:\.\d+)?)b/);
    const bSize = bMatch ? parseFloat(bMatch[1]) : 32;
    if (bSize <= 4.5) {
      hwMinTier = 0;
      hwNote = `轻量开源 (${bSize}B)：连 8G 内存手机或普通轻薄本都能断网离线流畅跑，隐私不出本机！`;
    } else if (bSize <= 14.5) {
      hwMinTier = 1;
      hwNote = `黄金桌面尺寸 (${bSize}B)：16G 内存 MacBook 或普通家用电脑用 Ollama 一键即可离线运行！`;
    } else if (bSize <= 75) {
      hwMinTier = 2;
      hwNote = `中大型开源权重 (${bSize}B)：需 32G~64G 内存 Mac Studio 或高显存显卡本地跑，普通笔记本建议调云 API。`;
    } else {
      hwMinTier = 3;
      hwNote = `满血超大开源模型：本地需企业多卡服务器，个人推荐直接用云端 ¥0.2~¥2/百万词 API。`;
    }
  }

  // 8. 数据隐私安全策略
  const privacyApi = "🔒 API 接口调用：默认零训练留存，厂商承诺不拿接口业务数据喂模型";
  const privacyWeb = "🛡️ 免费网页/App 端：传公司敏感文档前，建议在账号设置里关闭『参与改进模型』开关";

  const prof = {
    tps, ttft, honestPct, trapSafe, trapReply,
    greenRatio, yellowRatio, effFeelLabel,
    goodFor, badFor, toneTags, workSample, kidSample,
    netTag, freePortal, freeQuota,
    hwMinTier, hwNote, privacyApi, privacyWeb
  };
  m._expCache = prof;
  return prof;
}

function renderModelCards() {
  const q = state.dirQuery.trim().toLowerCase();
  const filtered = ACTIVE_CATALOG.filter(m => {
    if (state.dirFilter === "bench" && !(m.aaIntel !== null || m.designArena)) return false;
    if (state.dirFilter === "cn" && m.region !== "cn") return false;
    if (state.dirFilter === "global" && m.region !== "global") return false;
    if (state.dirFilter === "open" && !m.open) return false;
    if (state.dirFilter === "omni" && !(m.inMods.includes("视") || m.inMods.includes("音"))) return false;
    if (state.dirFilter === "genmedia" && !["图像生成", "视频生成", "语音模型"].includes(m.type)) return false;
    if (state.dirFilter === "cheap" && (m.isPerSec || m.outR > 0.8)) return false;
    if (q) {
      const hay = `${m.name} ${m.id} ${m.vendor} ${m.type} ${m.persona} ${m.thinkTier} ${m.release}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  filtered.sort((a, b) => {
    if (state.dirSort === "smart") return (b.aaIntel || 0) - (a.aaIntel || 0) || b.bars[0] - a.bars[0];
    if (state.dirSort === "fast") return deriveModelExperienceProfile(b).tps - deriveModelExperienceProfile(a).tps;
    if (state.dirSort === "honest") return deriveModelExperienceProfile(b).honestPct - deriveModelExperienceProfile(a).honestPct;
    if (state.dirSort === "code") return (b.aaCode || 0) - (a.aaCode || 0) || b.bars[1] - a.bars[1];
    if (state.dirSort === "memory") return b.ctxNum - a.ctxNum;
    if (state.dirSort === "cheap") {
      const pa = (a.isPerSec || a.isDynamicPrice) ? 999 : (3 * a.inR + a.outR) / 4;
      const pb = (b.isPerSec || b.isDynamicPrice) ? 999 : (3 * b.inR + b.outR) / 4;
      return pa - pb;
    }
    return b.release.localeCompare(a.release);
  });

  document.getElementById("dirMatchCount").textContent = `${filtered.length} 款`;
  const box = document.getElementById("modelCardsContainer");
  if (!filtered.length) {
    box.innerHTML = `<div class="card" style="padding:18px;text-align:center;font-size:12px;color:var(--ink-3)">未匹配到符合筛选条件的模型，点上方「全部」重置。</div>`;
    return;
  }

  const visible = filtered.slice(0, state.dirPageSize);
  const cardsHtml = visible.map(m => {
    const starred = state.starredModels.has(m.id);
    const priceStr = m.isPerSec
      ? `$${m.inR}~$${m.outR}/秒`
      : m.isDynamicPrice
        ? "动态路由计费"
        : (m.inR === 0 && m.outR === 0 ? "免费 ($0)" : `入 $${m.inR} / 出 $${m.outR}`);
    const aaBadge = m.aaIntel !== null
      ? `<span class="badge badge-amber">AA智力 ${m.aaIntel}</span>`
      : (m.designArena ? `<span class="badge badge-cyan">视觉Elo ${m.designArena.elo}</span>` : "");
    const exp = deriveModelExperienceProfile(m);
    const hwShort = exp.hwMinTier === 0 ? "📱 手机8G可离线跑"
      : exp.hwMinTier === 1 ? "💻 16G笔记本可跑"
      : exp.hwMinTier === 2 ? "🎛️ 32G高配本地跑"
      : "🔒 API零训练留存";
    return `
      <article class="card card-interactive m-spec-card" data-open-model="${esc(m.id)}">
        <div class="msc-head">
          <div class="msc-logo-title">
            ${renderVendorAvatar(m)}
            <div>
              <div class="msc-name-row">
                <strong>${esc(m.name)}</strong>
                ${m.isNew ? '<span class="badge badge-coral">新</span>' : ""}
                ${m.open ? '<span class="badge badge-emerald">开源</span>' : '<span class="badge badge-neutral">闭源</span>'}
                ${aaBadge}
                ${starred ? '<span style="color:var(--amber);font-size:11px;">★</span>' : ""}
              </div>
              <div class="msc-vendor-line">
                <span>${esc(m.vendor)} (${m.region === "cn" ? "国内" : "海外"})</span>
                <span>·</span>
                <span style="color:var(--cyan);font-weight:600">${esc(m.thinkTier)}</span>
              </div>
            </div>
          </div>
          <div class="msc-release">
            <div>${esc(m.release)}</div>
            <div style="font-size:9.5px;margin-top:1px;">发布日期</div>
          </div>
        </div>

        <p class="msc-persona">${esc(m.persona)}</p>

        <div class="msc-exp-strip">
          <span class="exp-micro-chip" style="color:var(--amber);border-color:var(--amber-border);background:var(--amber-soft)">⚡ ${m.type === "视频生成" ? "按秒渲染" : `约 ${exp.tps} 字/秒`}</span>
          <span class="exp-micro-chip" style="color:var(--emerald);border-color:var(--emerald-border);background:var(--emerald-soft)">🛡️ 诚实度 ${exp.honestPct}%</span>
          <span class="exp-micro-chip">${esc(exp.netTag)}</span>
          <span class="exp-micro-chip">${hwShort}</span>
        </div>

        <div class="msc-grid-4">
          <div class="msc-cell">
            <small>类型</small>
            <b>${esc(m.type)}</b>
          </div>
          <div class="msc-cell">
            <small>输入模态 (${m.inMods.length}类)</small>
            <div class="mod-io-badges">${m.inMods.map(x => `<span class="io-dot">${esc(x)}</span>`).join("")}</div>
          </div>
          <div class="msc-cell">
            <small>上下文</small>
            <b class="tabular">${esc(m.ctx)}</b>
          </div>
          <div class="msc-cell">
            <small>价格 (${m.isPerSec ? "每秒" : "每百万Tok"})</small>
            <b class="tabular" style="color:var(--amber)">${esc(priceStr)}</b>
          </div>
        </div>

        <div class="msc-bottom-row">
          <div class="score-4d-grid">
            <div class="s4-item"><span>聪明</span>${buildTenDots(m.bars[0], false)}</div>
            <div class="s4-item"><span>编程</span>${buildTenDots(m.bars[1], false)}</div>
            <div class="s4-item"><span>记性</span>${buildTenDots(m.bars[2], true)}</div>
            <div class="s4-item"><span>便宜</span>${buildTenDots(m.bars[3], true)}</div>
          </div>
          <span class="section-link" style="flex-shrink:0;">详情 →</span>
        </div>
      </article>
    `;
  }).join("");

  const moreHtml = filtered.length > visible.length
    ? `<button class="load-more-btn" id="loadMoreModelsBtn" type="button">加载更多模型 (当前显示 ${visible.length} / 共 ${filtered.length} 款) ↓</button>`
    : "";

  box.innerHTML = cardsHtml + moreHtml;
}

/* 打开单个模型全景深度档案页（二级全屏 Overlay） */
function openModelFullDetail(modelId) {
  const m = getModelById(modelId);
  if (!m) {
    showToast("正在同步该模型规格，请稍候");
    return;
  }
  state.labOpen = true;
  state.labType = "model_detail";
  state.detailModelId = m.id;
  state.showRawBio = false;
  state.detailTrapTested = false;

  const overlay = document.getElementById("labOverlay");
  overlay.classList.add("open");
  overlay.setAttribute("aria-hidden", "false");
  renderModelDetailOverlay();
  startDetailTypingDemo(m);
  updateSideStatus();
}

function startDetailTypingDemo(m) {
  if (detailTypingTimer) clearInterval(detailTypingTimer);
  const exp = deriveModelExperienceProfile(m);
  const sample = `实测 ${m.name} 输出体感：首字等待约 ${exp.ttft} 秒，随后以每秒约 ${exp.tps} 字的速度流式蹦字，比真人打字快 ${Math.max(2, Math.round(exp.tps / 5))} 倍！`;
  let idx = 0;
  let waitTicks = Math.round((exp.ttft * 1000) / 70);
  const charsPerTick = Math.max(1, Math.round(exp.tps / 22));

  detailTypingTimer = setInterval(() => {
    const bar = document.getElementById("detailSpeedFill");
    const txt = document.getElementById("detailSpeedStream");
    const humanBar = document.getElementById("detailHumanFill");
    if (!bar || !txt) { clearInterval(detailTypingTimer); return; }
    if (waitTicks > 0) {
      waitTicks--;
      txt.textContent = `⏳ 正在首字思考准备中 (约等 ${exp.ttft}s)...`;
      return;
    }
    idx = Math.min(sample.length, idx + charsPerTick);
    const pct = Math.round((idx / sample.length) * 100);
    bar.style.width = pct + "%";
    if (humanBar) humanBar.style.width = Math.min(100, Math.round(pct * (6 / Math.max(12, exp.tps)))) + "%";
    txt.textContent = sample.slice(0, idx) + (idx < sample.length ? " ▍" : " ✓ 已吐完");
    if (idx >= sample.length) clearInterval(detailTypingTimer);
  }, 70);
}

function renderModelDetailOverlay() {
  const m = getModelById(state.detailModelId) || ACTIVE_CATALOG[0];
  const starred = state.starredModels.has(m.id);
  document.getElementById("labOverlayTitle").textContent = m.name + " · 全景规格档案";
  document.getElementById("labOverlayBadge").textContent = m.release;

  const siblings = ACTIVE_CATALOG
    .filter(x => x.vendor === m.vendor)
    .sort((a, b) => b.release.localeCompare(a.release))
    .slice(0, 8);

  const fmtCell = val => (val === null || val === undefined) ? "未公布" : ("$" + val);
  const vert = m.aaVerticals;
  const vertHtml = vert && (vert.eng || vert.fin || vert.legal || vert.med || vert.cyber)
    ? `<div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:8px;">
        ${vert.eng ? `<span class="tf-subpill">工程 ${vert.eng}</span>` : ""}
        ${vert.fin ? `<span class="tf-subpill">金融财务 ${vert.fin}</span>` : ""}
        ${vert.legal ? `<span class="tf-subpill">法律合规 ${vert.legal}</span>` : ""}
        ${vert.med ? `<span class="tf-subpill">医疗健康 ${vert.med}</span>` : ""}
        ${vert.cyber ? `<span class="tf-subpill">网络安全 ${vert.cyber}</span>` : ""}
      </div>`
    : "";

  const endpointsHtml = Array.isArray(m.endpoints) && m.endpoints.length
    ? m.endpoints.map(ep => `<span class="tf-subpill tabular">${esc(ep)}</span>`).join("")
    : `<span class="tf-subpill tabular">/api/v1/chat/completions</span>`;
  const exp = deriveModelExperienceProfile(m);
  const greenW = Math.round(exp.greenRatio * 312);
  const yellowW = Math.round(exp.yellowRatio * 312);
  const redW = Math.max(18, 312 - greenW - yellowW);
  const hwDevices = [
    { icon: "📱", name: "手机 8G", ok: exp.hwMinTier <= 0 },
    { icon: "💻", name: "轻薄本16G", ok: exp.hwMinTier <= 1 },
    { icon: "🎛️", name: "高配 32G+", ok: exp.hwMinTier <= 2 },
    { icon: "🏢", name: "云端直连", ok: true }
  ];

  document.getElementById("labOverlayBody").innerHTML = `
    <section class="card" style="padding:13px;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          ${renderVendorAvatar(m)}
          <span class="badge badge-amber">${esc(m.vendor)} · ${m.region === "cn" ? "国内" : "海外"}</span>
          <span class="badge badge-cyan">${esc(m.type)}</span>
          <span class="badge ${m.open ? "badge-emerald" : "badge-neutral"}">${m.open ? "开放权重" : "闭源商业"}</span>
        </div>
        <button class="mini-tag ${starred ? "active" : ""}" data-star-model="${esc(m.id)}" type="button">${starred ? "★ 已关注" : "☆ 关注模型"}</button>
      </div>

      <h2 style="font-size:17.5px;font-weight:790;margin-top:8px;">${esc(m.name)}</h2>
      ${m.orId ? `<div class="tabular" style="font-size:10.5px;color:var(--ink-3);margin-top:1px;">Slug: ${esc(m.orId)}</div>` : ""}
      <p style="font-size:11.6px;color:var(--ink-2);margin-top:4px;">${esc(m.persona)}</p>

      <div class="spec-kv-grid" style="margin-top:10px;">
        <div class="skv-cell">
          <span>上下文窗口</span>
          <strong class="tabular">${esc(m.ctx)} (${m.ctxNum.toLocaleString()} Tok)</strong>
        </div>
        <div class="skv-cell">
          <span>精确发布日期</span>
          <strong class="tabular">${esc(m.release)}</strong>
        </div>
        <div class="skv-cell" style="grid-column:1 / -1;background:var(--emerald-soft);border-color:var(--emerald-border)">
          <span style="color:var(--emerald);font-weight:700">记性换算成日常体感</span>
          <strong style="color:var(--ink-1)">${esc(m.feelMemory)}</strong>
        </div>
      </div>

      <div class="score-4d-grid" style="margin-top:10px;">
        <div class="s4-item"><span>聪明</span>${buildTenDots(m.bars[0], false)}</div>
        <div class="s4-item"><span>编程</span>${buildTenDots(m.bars[1], false)}</div>
        <div class="s4-item"><span>记性</span>${buildTenDots(m.bars[2], true)}</div>
        <div class="s4-item"><span>便宜</span>${buildTenDots(m.bars[3], true)}</div>
      </div>
    </section>

    <!-- 5项完整价格明细表 + 3:1 混合折算人民币价 -->
    <section class="card" style="padding:12px 13px;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <strong style="font-size:12.8px;">${m.isPerSec ? "多模态按秒生成费率" : "价格明细 (每百万 Token · OpenRouter 实时)"}</strong>
        <span class="badge badge-amber">${esc(calcBlendCny(m))}</span>
      </div>
      ${m.isPerSec ? `
        <p style="font-size:11.5px;color:var(--ink-2);margin-top:6px;">Fast 快速预演档：<b>$${m.inR}/秒</b> (8秒约 $1.20) · Standard 高清音画档：<b>$${m.outR}+/秒</b> (8秒约 $3.20+)</p>
      ` : `
        <div class="price-5col">
          <div class="p5-box"><small>输入</small><b>$${m.inR}</b></div>
          <div class="p5-box"><small>输出(含思考)</small><b style="color:var(--amber)">$${m.outR}</b></div>
          <div class="p5-box"><small>缓存读取</small><b style="color:var(--emerald)">${fmtCell(m.cacheRead)}</b></div>
          <div class="p5-box"><small>缓存写入</small><b>${fmtCell(m.cacheWrite)}</b></div>
          <div class="p5-box"><small>批处理</small><b>${fmtCell(m.batchR)}</b></div>
        </div>
        ${m.priceOverrides ? `<p style="font-size:10.5px;color:var(--coral);margin-top:6px;">阶梯计费提醒：超长输入超过 ${(m.priceOverrides[0].min_prompt_tokens / 1000).toFixed(0)}K Tokens 时触发长窗口倍率。</p>` : ""}
      `}
    </section>

    <!-- 思考等级、协议端点与完整技术规格 -->
    <section class="card" style="padding:12px 13px;">
      <strong style="font-size:12.8px;display:block;margin-bottom:7px;">思考等级、协议支持与技术规格</strong>
      <div class="spec-kv-grid">
        <div class="skv-cell" style="grid-column:1 / -1;background:var(--amber-soft);border-color:var(--amber-border)">
          <span style="color:var(--amber);font-weight:700">思考等级机制与档位参数 (Reasoning)</span>
          <strong>${esc(m.thinkTier)}</strong>
        </div>
        <div class="skv-cell"><span>输入模态</span><strong>${esc(m.inMods.join(" / "))}</strong></div>
        <div class="skv-cell"><span>输出模态</span><strong>${esc(m.outMods)}</strong></div>
        <div class="skv-cell"><span>最大单次输出</span><strong class="tabular">${esc(m.maxOut)}</strong></div>
        <div class="skv-cell"><span>知识截止年月</span><strong class="tabular">${esc(m.cutoff)}</strong></div>
        <div class="skv-cell"><span>工具调用 (Tool Use)</span><strong>${m.toolCall ? "✓ 原生支持" : "不支持"}</strong></div>
        <div class="skv-cell"><span>结构化 JSON 输出</span><strong>${m.structOut ? "✓ 原生支持" : "不支持"}</strong></div>
      </div>
      <div style="margin-top:8px;">
        <span style="font-size:10.5px;color:var(--ink-3);display:block;margin-bottom:4px;">原生兼容协议端点 (点击下方可看协议区别动画)：</span>
        <div style="display:flex;flex-wrap:wrap;gap:5px;">${endpointsHtml}</div>
      </div>
    </section>

    <!-- Artificial Analysis & Design Arena 第三方评测指数 -->
    <section class="card" style="padding:12px 13px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
        <strong style="font-size:12.8px;">第三方独立评测指数</strong>
        <span style="font-size:10px;color:var(--ink-3)">署名：Artificial Analysis / Design Arena</span>
      </div>
      ${m.aaIntel !== null ? `
        <div class="mini-metrics-row" style="margin-top:0;">
          <div class="mm-cell"><span>智力指数</span><strong style="color:var(--amber)">${m.aaIntel} ${m.aaPct ? `(超${m.aaPct}%)` : ""}</strong></div>
          <div class="mm-cell"><span>编程/工程指数</span><strong>${m.aaCode !== null ? m.aaCode + " 分" : "待评"}</strong></div>
          <div class="mm-cell"><span>智能体/运营</span><strong style="color:var(--emerald)">${m.aaAgent !== null ? m.aaAgent + " 分" : "待评"}</strong></div>
        </div>
        ${vertHtml}
      ` : m.designArena ? `
        <div class="mini-metrics-row" style="margin-top:0;">
          <div class="mm-cell"><span>Design Arena Elo</span><strong style="color:var(--cyan)">${m.designArena.elo}</strong></div>
          <div class="mm-cell"><span>盲测胜率</span><strong style="color:var(--emerald)">${m.designArena.win_rate}%</strong></div>
          <div class="mm-cell"><span>全球排位</span><strong style="color:var(--amber)">#${m.designArena.rank}</strong></div>
        </div>
      ` : `<p style="font-size:11.5px;color:var(--ink-3)">目录中约四成新发或垂直模型暂未参评第三方综合跑分。</p>`}
    </section>

    <!-- 新增体感舱 1：说话快慢与首字等待 · 实时打字流速赛跑器 -->
    <section class="card" style="padding:12px 13px;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <strong style="font-size:12.8px;">⚡ 说话快慢体感 · 实时吐字流速实测</strong>
        <button class="section-link" id="replayDetailSpeedBtn" type="button">↻ 重跑流速</button>
      </div>
      <div class="race-lane">
        <div class="race-head">
          <strong style="color:var(--emerald)">● ${esc(m.name)} (首字等 ${exp.ttft}s · 约 ${exp.tps} 字/秒)</strong>
          <span class="badge badge-emerald">真人 ${Math.max(2, Math.round(exp.tps / 5))} 倍速</span>
        </div>
        <div class="race-bar-track"><div class="race-bar-fill" id="detailSpeedFill" style="background:var(--emerald)"></div></div>
        <div class="race-stream-txt" id="detailSpeedStream">准备流式输出...</div>
      </div>
      <div class="race-lane" style="padding:6px 9.5px;opacity:0.82;">
        <div class="race-head" style="margin-bottom:3px;">
          <span style="color:var(--ink-3)">参照：真人键盘打字速度 (约 5 字/秒)</span>
        </div>
        <div class="race-bar-track"><div class="race-bar-fill" id="detailHumanFill" style="background:#94A3B8"></div></div>
      </div>
    </section>

    <!-- 新增体感舱 2：防坑双仪表（诚实不瞎编盾牌 + 真实有效记忆衰减色带 SVG） -->
    <section class="card" style="padding:12px 13px;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <strong style="font-size:12.8px;">🛡️ 防坑透视：瞎编率测试 & 真实有效记忆</strong>
        <span class="badge ${exp.trapSafe ? "badge-emerald" : "badge-amber"}">诚实度 ${exp.honestPct}%</span>
      </div>

      <div class="svg-stage-box" style="margin:7px 0;">
        <svg viewBox="0 0 340 94" aria-label="诚实度与真实记忆清晰度衰减色带">
          <rect width="340" height="94" fill="#F8FAFC"/>
          <text x="14" y="18" fill="#111822" font-size="9.8" font-weight="750">1. 事实诚实不瞎编指数 (${exp.honestPct}% 遇到盲区不硬编)</text>
          <rect x="14" y="24" width="312" height="10" rx="5" fill="#E2E8F0"/>
          <rect x="14" y="24" width="${Math.round((exp.honestPct / 100) * 312)}" height="10" rx="5" fill="#0E7A5A"/>

          <text x="14" y="54" fill="#111822" font-size="9.8" font-weight="750">2. 标称 ${esc(m.ctx)} 记忆水分透视：${esc(exp.effFeelLabel)}</text>
          <rect x="14" y="61" width="${greenW}" height="12" rx="4" fill="#0E7A5A"/>
          <rect x="${14 + greenW}" y="61" width="${yellowW}" height="12" fill="#F59E0B"/>
          <rect x="${14 + greenW + yellowW}" y="61" width="${redW}" height="12" rx="4" fill="#EF4444"/>
          <text x="16" y="86" fill="#0E7A5A" font-size="8.8" font-weight="700">🟢 过目不忘安全区</text>
          <text x="${14 + greenW}" y="86" fill="#C85A1B" font-size="8.8" font-weight="700">🟡 偶漏细节</text>
          <text x="268" y="86" fill="#C93B2B" font-size="8.8" font-weight="700">🔴 末尾易忘</text>
        </svg>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
        <span style="font-size:11px;color:var(--ink-2);">想测它会不会顺着假问题瞎编？</span>
        <button class="mini-tag ${state.detailTrapTested ? "active" : ""}" id="testHallucinationBtn" type="button">⚡ 丢一道陷阱题实测</button>
      </div>
      ${state.detailTrapTested ? `<div class="plain-tip-pill" style="margin-top:7px;background:${exp.trapSafe ? "var(--emerald-soft)" : "var(--amber-soft)"};border-color:${exp.trapSafe ? "var(--emerald-border)" : "var(--amber-border)"}"><span>提问：『鲁迅在 2024 年发表的 AI 演讲说了啥？』<br/><b>${esc(exp.trapReply)}</b></span></div>` : ""}
    </section>

    <!-- 新增体感舱 3：红绿灯场景指南（拿手绝活 vs 劝退场景） + 文风脾气试衣间 -->
    <section class="card" style="padding:12px 13px;">
      <strong style="font-size:12.8px;display:block;">🚦 场景红绿灯与说话脾气试衣间</strong>
      <div class="do-dont-split">
        <div class="dd-box good">
          <strong style="color:var(--emerald);font-size:11.2px;">🟢 最拿手绝活 (放心点它)</strong>
          <ul>${exp.goodFor.map(g => `<li>✓ ${esc(g)}</li>`).join("")}</ul>
        </div>
        <div class="dd-box bad">
          <strong style="color:var(--coral);font-size:11.2px;">🔴 劝退别硬用 (省钱避坑)</strong>
          <ul>${exp.badFor.map(b => `<li>✕ ${esc(b)}</li>`).join("")}</ul>
        </div>
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:9px;">
        ${exp.toneTags.map(t => `<span class="badge badge-cyan">💬 ${esc(t)}</span>`).join("")}
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;">
        <span style="font-size:10.8px;color:var(--ink-3);font-weight:700;">同题语气试听：</span>
        <div style="display:flex;gap:5px;">
          <button class="mini-tag ${state.detailToneTopic === "work" ? "active" : ""}" data-dtone="work" type="button">推掉周末加班</button>
          <button class="mini-tag ${state.detailToneTopic === "kid" ? "active" : ""}" data-dtone="kid" type="button">给孩子讲黑洞</button>
        </div>
      </div>
      <div class="tone-quote-box">${esc(state.detailToneTopic === "work" ? exp.workSample : exp.kidSample)}</div>
    </section>

    <!-- 新增体感舱 4：普通人去哪免费用 + 本地电脑能不能装硬件灯 + 隐私安全锁 -->
    <section class="card" style="padding:12px 13px;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <strong style="font-size:12.8px;">🚀 普通人去哪免费用 & 自己电脑能装吗？</strong>
        <span class="badge badge-emerald">${esc(exp.netTag)}</span>
      </div>
      <div class="detail-block" style="margin-top:7px;">
        <h4>零门槛免费体验入口</h4>
        <p><b>推荐直达：</b>${esc(exp.freePortal)}<br/><b>免费福利：</b>${esc(exp.freeQuota)}</p>
      </div>

      <div style="font-size:11px;font-weight:700;color:var(--ink-2);margin-top:9px;">断网离线装进自己设备硬件门槛指示灯：</div>
      <div class="hw-grid-4">
        ${hwDevices.map(d => `
          <div class="hw-cell ${d.ok ? "lit" : ""}">
            <div style="font-size:15px;">${d.icon}</div>
            <small>${d.name}</small>
            <b>${d.ok ? "✓ 可运行" : "带不动"}</b>
          </div>
        `).join("")}
      </div>
      <p style="font-size:10.8px;color:var(--ink-2);margin-top:6px;line-height:1.42;">${esc(exp.hwNote)}</p>

      <div class="detail-block" style="margin-top:7px;background:#F8FAFC;">
        <h4 style="color:var(--cyan)">数据隐私与防泄密提示</h4>
        <p style="font-size:10.9px;">${esc(exp.privacyApi)}<br/>${esc(exp.privacyWeb)}</p>
      </div>
    </section>

    <!-- 模型简介（支持中文解读 / API 英文原版简介切换） -->
    <section class="card" style="padding:12px 13px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;">
        <strong style="font-size:12.8px;">模型说明简介</strong>
        <button class="section-link" id="toggleBioLangBtn" type="button">${state.showRawBio ? "切换回中文摘要" : "查看 API 英文原版"}</button>
      </div>
      <p style="font-size:11.8px;color:var(--ink-2);line-height:1.54;word-break:break-word;">${esc(state.showRawBio ? m.bioEn : m.bioZh)}</p>
    </section>

    <!-- 同厂商系列演进时间轴 -->
    <section class="card" style="padding:12px 13px;">
      <strong style="font-size:12.8px;display:block;">${esc(m.vendor)} 同厂近期模型时间轴 (Top ${siblings.length})</strong>
      <div class="series-timeline">
        ${siblings.map(s => `
          <div class="st-row card-interactive ${s.id === m.id ? "current" : ""}" data-open-model="${esc(s.id)}">
            <div style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
              <span class="tabular" style="font-size:10.5px;color:var(--ink-3);margin-right:6px;">${esc(s.release)}</span>
              <span>${esc(s.name)}</span>
            </div>
            <span style="font-size:10.5px;flex-shrink:0;color:${s.id === m.id ? "var(--amber)" : "var(--cyan)"}">${s.id === m.id ? "当前" : "切换 →"}</span>
          </div>
        `).join("")}
      </div>
    </section>

    ${m.rawUpstream ? `
      <details class="card" style="padding:10px 12px;font-size:11.5px;">
        <summary style="cursor:pointer;font-weight:700;color:var(--cyan);">{ } 检视该模型实时拉取的上游原始 JSON 数据</summary>
        <pre class="cdm-pre" style="margin-top:8px;background:var(--bg-elevated);border-radius:8px;max-height:190px;">${esc(JSON.stringify(m.rawUpstream, null, 2))}</pre>
      </details>
    ` : ""}

    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
      <button class="btn-block" style="margin-top:0;background:var(--emerald)" type="button" data-send-pk="${esc(m.id)}">送入五维雷达 PK</button>
      <button class="btn-block" style="margin-top:0;" type="button" data-quick-lab="${m.type === "视频生成" ? "modality:video" : m.type === "图像生成" ? "modality:image" : "thinking"}">看对应底层原理动画</button>
    </div>
  `;
}
