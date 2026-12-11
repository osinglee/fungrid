"use strict";
/* 模块 02：Tab 1 情报 · 国内外实时 AI 新闻热点聚合管线、自动简报与订阅官价监控 */

/* ================= 2. 六源国内外实时 AI 新闻热点聚合管线 + 专题简报 (TAB 1) ================= */
state.digestTopic = "cn_hot";
state.newsStats = {
  syncing: false,
  syncedAt: null,
  cnCount: 0,
  globalCount: 0,
  openCount: 0,
  totalLive: 0
};

const LIVE_DIGEST_DATA = {
  cn_hot: [
    "12-08 Google 发布图像模型 Nano Banana 3 ($1.5/$7.5)，落笔前支持深度思考构图与海报排版。",
    "12-04 阿里开源 Qwen4 35B-A3B，仅 3B 激活参数撑起 1M 视觉视频上下文，输入低至 $0.024/M。",
    "11-17 至 11-18 OpenAI GPT-6.2 Astra 与 Google Gemini 4 Neon 先后刷新 AA 智力指数 62 分并列榜首。"
  ],
  global_hot: [
    "OpenAI /v1/responses 与 Anthropic /v1/messages 均已完成服务端缓存与四档思考 effort 标准化。",
    "Linux 基金会旗下 MCP (工具接入层) 与 A2A (跨智能体派单层) 确立互补边界，企业采用率突破 70%。",
    "高并发 Agent 普遍切向『Flash 模型意图分流 + Sonnet/Sol 主力 + Astra/Opus 兜底』三级成本漏斗。"
  ],
  open_hot: [
    "超稀疏 MoE 成绝对主流：MiniMax M4 达 2.74T 总参/66B 激活，阶跃 Step 5 达 600B 总参/27B 激活。",
    "提示词缓存读取折扣普遍达 90%~95%，开启交接本与前缀缓存锚点可直接省下 80% 研发账单。",
    "4-bit 量化 4B 开源模型已可在主流 8G 手机或 16G 笔记本离线流畅运行，隐私数据无需出本机。"
  ]
};

const NEWS_DATA = [
  {
    id: "nb3_muse",
    cat: "media",
    vendorKey: "google",
    vendor: "Google & Meta · 2026-12-08",
    signal: "12月新发",
    signalCls: "badge-amber",
    title: "Nano Banana 3 思考型生图与 Meta Muse Ember 1.1 免费五模态同日上线",
    plainBody: "说人话：以前生图模型接到复杂指令直接瞎画；12月8日刚发的 Nano Banana 3 会先用深度思考排好遮挡关系和文字再渲染。同日 Meta 放出 1M 窗口的 Muse Ember 1.1 免费版，文字/图片/音频/视频/文档五模态全白嫖。",
    rawBody: "发版参数：Nano Banana 3 (2026-12-08, 图像生成, 131K/65K, $1.5/$7.5, 支持深度思考)；Muse Ember 1.1 (2026-12-08, 五模态输入, 1M 窗口, $0/$0 免费配额)。",
    hypeScore: "含金量 9.0/10 · 思考链正式跨界进入 2D 图像排版生成",
    impact: "电商带字海报抽卡废片率大幅下降；个人开发者拥有了零成本 1M 全模态测试基座。",
    relLab: "modality:image",
    relLabText: "科普：2D图像去噪原理",
    relModelId: "nano-banana-3",
    relModelText: "Nano Banana 3 档案"
  },
  {
    id: "qwen4_open",
    cat: "infra",
    vendorKey: "deepseek_cn",
    vendor: "阿里通义 & MiniMax · 12月初",
    signal: "国产MoE爆发",
    signalCls: "badge-emerald",
    title: "Qwen4 35B-A3B ($0.024/M) 与 MiniMax M4 (2.74T总参) 刷新开源稀疏极限",
    plainBody: "说人话：12月4日开源的 Qwen4 35B 每个词只唤醒 3B 参数，百万 Token 输入只要 2.4 美分（约人民币 1 毛 7）还能看视频！而前一天发布的 MiniMax M4 把总参数堆到惊人的 2.74 万亿却只激活 66B，单次能连续吐出 52 万字长文。",
    rawBody: "发版参数：Qwen4 35B A3B (2026-12-04, 开源多模态, 1M 窗口, 入 $0.024 / 出 $0.144)；MiniMax M4 (2026-12-03, 开放权重, 1M/524K, 入 $0.8 / 出 $3.1, AA智力分 47)。",
    hypeScore: "含金量 9.4/10 · MoE 稀疏比突破让本地部署与极低价长视频理解同时落地",
    impact: "中小团队私有化部署多模态模型的显存门槛直接砍半。",
    relLab: "moe",
    relLabText: "科普：MoE稀疏省钱动画",
    relModelId: "qwen4-35b-a3b",
    relModelText: "Qwen4 35B 档案"
  },
  {
    id: "gpt62",
    cat: "model",
    vendorKey: "openai",
    vendor: "OpenAI · 2026-11-17",
    signal: "智力榜首 62分",
    signalCls: "badge-amber",
    title: "GPT-6.2 Astra ($8/$40) 与 Sol ($2/$10)：四档思考预算与 Responses 托管",
    plainBody: "说人话：11月17日发布的 GPT-6.2 双子星均升级至 1M 上下文（约一次读完一整套《三体》），开放 low/medium/high/xhigh 四档思考调节，缓存读取低至 $0.4/M（省 95%），但开高思考档时注意 5 倍输出税。",
    rawBody: "发版参数：2026-11-17 发布，视觉/文档输入，1M 上下文 / 128K 最大输出；Astra 入 $8 / 出 $40 / 缓读 $0.4 / 缓写 $10，AA 智力指数 62 (超过 97% 模型)。",
    hypeScore: "含金量 9.3/10 · Sol 适合扛日常主力，Astra 留给硬核架构与科研终审",
    impact: "配合 /v1/responses 状态续接，多轮复杂 Agent 无需客户端反复重传历史消息。",
    relLab: "thinking",
    relLabText: "科普：思考等级五档动画",
    relModelId: "gpt-6.2-astra",
    relModelText: "GPT-6.2 Astra 全规格"
  },
  {
    id: "gemini4_veo",
    cat: "media",
    vendorKey: "google",
    vendor: "Google · 2026-11-18",
    signal: "五模态满贯",
    signalCls: "badge-cyan",
    title: "Gemini 4 Neon 并列智力第一 ($3/$15) 与 Veo 3.1 原生音画视频管线",
    plainBody: "说人话：11月18日上线的 Gemini 4 Neon 智力同样冲上 62 分，但价格不到 Astra 的一半（$3/$15），而且文/图/音/视/档五种输入全吃，还能用 thinking_budget 给思考花费设硬上限；搭配 Veo 3.1 直接按秒出带音效视频。",
    rawBody: "发版参数：Gemini 4 Neon (2026-11-18, 五模态输入, 1M/943,718 max_out, 入 $3 / 出 $15 / 缓读 $0.15, AA智力 62)；Hydrogen (2026-11-12, $1.5/$7.5)。",
    hypeScore: "含金量 9.5/10 · 目前综合智力与价格比最能打的全模态旗舰之一",
    impact: "音视频原生多模态分析不再需要外挂语音转写与抽帧胶水服务。",
    relLab: "modality:video",
    relLabText: "科普：3D视频与四模态舱",
    relModelId: "gemini-4-neon",
    relModelText: "Gemini 4 Neon 档案"
  },
  {
    id: "claude5_family",
    cat: "model",
    vendorKey: "anthropic",
    vendor: "Anthropic · 09-22 至 11-09",
    signal: "代码统治力",
    signalCls: "badge-emerald",
    title: "Claude Fable 5.2 与 Opus/Sonnet/Haiku 5.5 集结：全系 1M 窗口 + 自适应思考",
    plainBody: "说人话：从 9 月底的 Opus/Sonnet 5.5 到 11 月 9 日压轴的顶配 Fable 5.2 ($8/$40)，Anthropic 全系标配 1M 窗口与 Adaptive 自适应思考，大型代码库重构与 Agent 办事稳定性依然稳居开发者口碑第一梯队。",
    rawBody: "系列阵容：Fable 5.2 (2026-11-09, $8/$40) · Haiku 5.5 (10-07, $0.1/$0.5) · Sonnet 5.5 (09-28, $2/$10) · Opus 5.5 (09-22, $4/$20, 缓读 $0.2)。",
    hypeScore: "含金量 9.4/10 · Sonnet 5.5 + Haiku 5.5 子智能体组合是当下最佳工程搭档",
    impact: "显式 cache_control 断点机制让百万代码库长驻对话具备极佳经济性。",
    relLab: "thinking",
    relLabText: "科普：自适应思考与参数",
    relModelId: "claude-opus-5.5",
    relModelText: "Claude Opus 5.5 档案"
  },
  {
    id: "mcp_a2a_news",
    cat: "infra",
    vendorKey: "anthropic",
    vendor: "Linux Foundation · 标准演进",
    signal: "协议定局",
    signalCls: "badge-cyan",
    title: "MCP 无状态企业核心与 A2A 协议汇流：厘清工具插槽与跨智能体派单边界",
    plainBody: "说人话：调数据库、查本地 Git 这类确定性『死工具』统一用 MCP；跨部门委托另一个拥有独立记忆与模型的『专职智能体』异步干活用 A2A。两套标准互补共存，不再重复造轮子。",
    rawBody: "架构规范：L1 推理状态层 (/v1/responses & /v1/messages) + L2 工具接入层 (MCP JSON-RPC 2.0) + L3 智能体协作层 (A2A Agent Card & Task)。",
    hypeScore: "含金量 9.1/10 · 现代企业级多智能体系统的必修基础设施",
    impact: "一次编写标准 MCP Server 即可在全系主流 AI 客户端无缝复用。",
    relLab: "protocol",
    relLabText: "科普：协议脉冲流向动画",
    relModelId: "deepseek-v4.1-flash",
    relModelText: "DeepSeek V4.1 档案"
  }
];

// 内置重磅模型深拆卡片统一打上 curated 分类标记
NEWS_DATA.forEach(item => { item.isCurated = true; });
let ACTIVE_NEWS_FEED = NEWS_DATA.slice();

function stripHtmlTags(raw) {
  return String(raw || "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, "\"")
    .replace(/&amp;/g, "&")
    .replace(/&#8217;|&rsquo;/g, "'")
    .replace(/&#8220;|&#8221;/g, "\"")
    .replace(/[\u2014\u2013]/g, " · ")
    .replace(/\s+/g, " ")
    .trim();
}

function formatRelTime(dateInput) {
  if (!dateInput) return "最新";
  const ts = typeof dateInput === "number" ? dateInput * 1000 : Date.parse(String(dateInput).replace(" ", "T"));
  if (Number.isNaN(ts)) return String(dateInput).slice(5, 16);
  const diffMin = Math.max(1, Math.round((Date.now() - ts) / 60000));
  if (diffMin < 60) return `${diffMin}分钟前`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr}小时前`;
  return new Date(ts).toISOString().slice(5, 10);
}

function inferNewsConnections(titleAndText) {
  const low = String(titleAndText || "").toLowerCase();
  let relLab = "thinking", relLabText = "体验：思考等级动画";
  let relModelId = "gpt-6.2-astra", relModelText = "关联旗舰规格";
  let vendorKey = "openai", topicZh = "AI 产业与技术前沿";

  if (/mcp|a2a|agent|智能体|助理|assistant|tool|workflow/.test(low)) {
    relLab = "protocol"; relLabText = "动画：MCP与Agent协作"; topicZh = "智能体(Agent)与自动化";
  } else if (/image|video|audio|voice|svg|图|视频|语音|眼镜|硬件|vision/.test(low)) {
    relLab = "modality:video"; relLabText = "动画：四模态生成原理"; topicZh = "多模态与智能硬件";
  } else if (/open source|github|开源|qwen|llama|deepseek|本地/.test(low)) {
    relLab = "moe"; relLabText = "动画：开源MoE省钱架构"; topicZh = "开源生态与普惠算力";
  }

  if (/claude|anthropic/.test(low)) {
    relModelId = "claude-opus-5.5"; relModelText = "Claude 系列规格"; vendorKey = "anthropic"; topicZh = "Anthropic / Claude 热点";
  } else if (/gemini|google|deepmind/.test(low)) {
    relModelId = "gemini-4-neon"; relModelText = "Gemini 系列规格"; vendorKey = "google"; topicZh = "Google AI 热点";
  } else if (/deepseek|qwen|千问|智谱|kimi|小米|字节|豆包|国产|开源/.test(low)) {
    relModelId = "qwen4-35b-a3b"; relModelText = "国产高性价比模型"; vendorKey = "deepseek_cn";
  } else if (/openai|chatgpt|gpt/.test(low)) {
    relModelId = "gpt-6.2-astra"; relModelText = "OpenAI 系列规格"; vendorKey = "openai"; topicZh = "OpenAI / ChatGPT 热点";
  } else if (/nvidia|gpu|chip|英伟达|算力|芯片|电/.test(low)) {
    relLab = "moe"; relLabText = "动画：为什么算力能降本"; topicZh = "AI 芯片与算力基础设施";
  }

  return { relLab, relLabText, relModelId, relModelText, vendorKey, topicZh };
}

/* 六源免 Key 跨域直连：实时拉取最新国内外 AI 新闻热点、HN 高赞榜与爆火开源项目 */
async function syncLiveHotNews(manualTrigger) {
  if (state.newsStats.syncing) return;
  state.newsStats.syncing = true;
  const statusEl = document.getElementById("liveNewsSyncText");
  if (statusEl) statusEl.textContent = "正在实时拉取 量子位 / 极客公园 / HackerNews / TechCrunch / GitHub...";

  try {
    const sinceIso = new Date(Date.now() - 25 * 86400000).toISOString().slice(0, 10);
    const rssWrap = u => "https://api.rss2json.com/v1/api.json?rss_url=" + encodeURIComponent(u);

    const [qbitRes, geekRes, oscRes, hnRes, tcRes, ghRes, hfRes] = await Promise.allSettled([
      fetch(rssWrap("https://www.qbitai.com/feed")),
      fetch(rssWrap("https://www.geekpark.net/rss")),
      fetch(rssWrap("https://www.oschina.net/news/rss")),
      fetch("https://hn.algolia.com/api/v1/search_by_date?query=AI+OR+LLM+OR+OpenAI+OR+Claude+OR+Gemini+OR+Agent&tags=story&numericFilters=points>25&hitsPerPage=8"),
      fetch(rssWrap("https://techcrunch.com/category/artificial-intelligence/feed/")),
      fetch(`https://api.github.com/search/repositories?q=ai+agent+created:>${sinceIso}&sort=stars&order=desc&per_page=6`),
      fetch("https://huggingface.co/api/daily_papers?limit=5")
    ]);

    const cnItems = [];
    const globalItems = [];
    const openItems = [];

    // 1. 解析中文 AI 权威媒体（量子位 + 极客公园 + 开源中国 AI 筛选）
    const parseCnRss = async (res, sourceName, filterAiOnly) => {
      if (res.status !== "fulfilled" || !res.value.ok) return;
      const j = await res.value.json();
      if (!j || !Array.isArray(j.items)) return;
      j.items.forEach((it, idx) => {
        const title = stripHtmlTags(it.title);
        const desc = stripHtmlTags(it.description || it.content || "");
        if (!title) return;
        if (filterAiOnly && !/AI|大模型|智能|模型|ChatGPT|Claude|OpenAI|Gemini|DeepSeek|算力|芯片|机器人|谷歌|英伟达|Agent|开源/i.test(title + " " + desc)) return;
        const conn = inferNewsConnections(title + " " + desc);
        const shortDesc = desc.length > 12 ? desc.slice(0, 135) + (desc.length > 135 ? "..." : "") : `来自${sourceName}的最新前沿报道，点击可查看摘要并跳转原文阅读详细内容。`;
        cnItems.push({
          id: `live_cn_${sourceName}_${idx}_${title.slice(0, 8)}`,
          cat: "cn_live",
          isLive: true,
          sourceName: sourceName,
          vendorKey: conn.vendorKey,
          vendor: `${sourceName} · ${formatRelTime(it.pubDate)}`,
          signal: "中文实时热点",
          signalCls: "badge-coral",
          title: title,
          plainBody: `热点导读 (${conn.topicZh})：${shortDesc}`,
          rawBody: `[${sourceName} 原始发布时间 ${it.pubDate || "今日"}] ${shortDesc}`,
          hypeScore: `实时媒体信源：${sourceName} · 聚焦 ${conn.topicZh}`,
          impact: "点击下方按钮可直接跳转媒体原文阅读完整图文报道，或进入实验室通过动画理解背后的技术原理。",
          link: it.link,
          ts: Date.parse(String(it.pubDate || "").replace(" ", "T")) || (Date.now() - idx * 600000),
          relLab: conn.relLab,
          relLabText: conn.relLabText,
          relModelId: conn.relModelId,
          relModelText: conn.relModelText
        });
      });
    };

    await parseCnRss(qbitRes, "量子位", false);
    await parseCnRss(oscRes, "开源中国", true);
    await parseCnRss(geekRes, "极客公园", true);

    // 2. 解析硅谷 TechCrunch AI 与 Hacker News 全球实时高赞讨论
    if (tcRes.status === "fulfilled" && tcRes.value.ok) {
      const j = await tcRes.value.json();
      (j.items || []).slice(0, 6).forEach((it, idx) => {
        const title = stripHtmlTags(it.title);
        const desc = stripHtmlTags(it.description || "").slice(0, 150);
        const conn = inferNewsConnections(title + " " + desc);
        globalItems.push({
          id: `live_tc_${idx}_${title.slice(0, 8)}`,
          cat: "global_live",
          isLive: true,
          sourceName: "TechCrunch AI",
          vendorKey: conn.vendorKey,
          vendor: `TechCrunch 硅谷 · ${formatRelTime(it.pubDate)}`,
          signal: "硅谷一手快讯",
          signalCls: "badge-cyan",
          title: title,
          plainBody: `中文看点 (${conn.topicZh})：硅谷权威科技媒体 TechCrunch 最新 AI 报道。核心摘要：${desc || title}`,
          rawBody: `[TechCrunch AI · ${it.pubDate}] ${desc}`,
          hypeScore: `海外一线信源 · 主题归类：${conn.topicZh}`,
          impact: "反映海外 AI 创投、头部大厂动态与商业化落地最新风向。",
          link: it.link,
          ts: Date.parse(String(it.pubDate || "").replace(" ", "T")) || (Date.now() - idx * 900000),
          relLab: conn.relLab,
          relLabText: conn.relLabText,
          relModelId: conn.relModelId,
          relModelText: conn.relModelText
        });
      });
    }

    if (hnRes.status === "fulfilled" && hnRes.value.ok) {
      const j = await hnRes.value.json();
      (j.hits || []).slice(0, 7).forEach((h, idx) => {
        const title = stripHtmlTags(h.title);
        if (!title) return;
        const conn = inferNewsConnections(title);
        const hnUrl = h.url || `https://news.ycombinator.com/item?id=${h.objectID}`;
        globalItems.push({
          id: `live_hn_${h.objectID || idx}`,
          cat: "global_live",
          isLive: true,
          sourceName: "Hacker News",
          vendorKey: conn.vendorKey,
          vendor: `Hacker News · ${formatRelTime(h.created_at_i)}`,
          signal: `🔥 ${h.points || 30}赞 · ${h.num_comments || 0}评`,
          signalCls: "badge-amber",
          title: title,
          plainBody: `全球开发者热议 (${conn.topicZh})：当前在 Hacker News 获得 ${h.points} 位工程师高赞推荐与 ${h.num_comments || 0} 条深度技术讨论，是今日全球极客圈关注度极高的 AI 话题。`,
          rawBody: `HN Story #${h.objectID} · Points: ${h.points} · Comments: ${h.num_comments} · URL: ${hnUrl}`,
          hypeScore: `社区真实热度：${h.points} Upvotes / ${h.num_comments} 条极客评论`,
          impact: "可点击直达原帖或 Hacker News 评论区查看全球一线工程师的真实实测褒贬。",
          link: hnUrl,
          ts: (h.created_at_i ? h.created_at_i * 1000 : Date.now()),
          relLab: conn.relLab,
          relLabText: conn.relLabText,
          relModelId: conn.relModelId,
          relModelText: conn.relModelText
        });
      });
    }

    // 3. 解析 GitHub 近期爆火 AI 开源项目与 Hugging Face 每日热门论文
    if (ghRes.status === "fulfilled" && ghRes.value.ok) {
      const j = await ghRes.value.json();
      (j.items || []).slice(0, 5).forEach(repo => {
        const desc = stripHtmlTags(repo.description || "近期全球开发者高频星标关注的开源 AI 工具与智能体仓库。");
        const conn = inferNewsConnections(repo.full_name + " " + desc);
        openItems.push({
          id: `live_gh_${repo.id}`,
          cat: "github_hf",
          isLive: true,
          sourceName: "GitHub 飙升榜",
          vendorKey: "deepseek_cn",
          vendor: `GitHub 开源 · ${repo.language || "AI"}`,
          signal: `⭐ ${Number(repo.stargazers_count || 0).toLocaleString()} Stars`,
          signalCls: "badge-emerald",
          title: `近期爆火开源项目：${repo.full_name}`,
          plainBody: `开源新秀解读：近一个月内新诞生并迅速狂揽 ${Number(repo.stargazers_count || 0).toLocaleString()} 星标的开源 AI 项目。项目作用：${desc}`,
          rawBody: `Repo: ${repo.full_name} · Stars: ${repo.stargazers_count} · Forks: ${repo.forks_count} · Updated: ${repo.pushed_at}`,
          hypeScore: `GitHub 真实星标飙升 · ${Number(repo.stargazers_count || 0).toLocaleString()} Stars`,
          impact: "开源工具可直接免费下载或参考其架构，在「实战」栏目用 5 步法复刻进你自己的项目。",
          link: repo.html_url,
          ts: Date.parse(repo.pushed_at) || Date.now(),
          relLab: "protocol",
          relLabText: "动画：学做AI项目与协议",
          relModelId: conn.relModelId,
          relModelText: conn.relModelText
        });
      });
    }

    if (hfRes.status === "fulfilled" && hfRes.value.ok) {
      const arr = await hfRes.value.json();
      (Array.isArray(arr) ? arr : []).slice(0, 4).forEach((p, idx) => {
        const title = stripHtmlTags(p.title || (p.paper && p.paper.title));
        const aiSum = stripHtmlTags((p.paper && p.paper.ai_summary) || p.summary || "").slice(0, 160);
        const upvotes = (p.paper && p.paper.upvotes) || 10;
        const pid = (p.paper && p.paper.id) || idx;
        openItems.push({
          id: `live_hf_${pid}`,
          cat: "github_hf",
          isLive: true,
          sourceName: "HuggingFace 热门论文",
          vendorKey: "openai",
          vendor: `HF Daily Papers · ${formatRelTime(p.publishedAt)}`,
          signal: `📄 论文热榜 ▲${upvotes}`,
          signalCls: "badge-cyan",
          title: title,
          plainBody: `前沿科研风向 (▲${upvotes} 推荐)：Hugging Face 今日社区高票入选论文。核心突破摘要：${aiSum}`,
          rawBody: `Hugging Face Paper ID: ${pid} · Published: ${p.publishedAt} · Summary: ${aiSum}`,
          hypeScore: `Hugging Face 每日精选论文 · 社区投票 ▲${upvotes}`,
          impact: "预示未来 3~6 个月新一代大模型在记忆机制、推理效率或多模态上的演进方向。",
          link: `https://huggingface.co/papers/${pid}`,
          ts: Date.parse(p.publishedAt) || Date.now(),
          relLab: "thinking",
          relLabText: "动画：思考推理底层原理",
          relModelId: "deepseek-v4-pro",
          relModelText: "开源推理模型规格"
        });
      });
    }

    const totalFetched = cnItems.length + globalItems.length + openItems.length;
    if (totalFetched > 0) {
      cnItems.sort((a, b) => b.ts - a.ts);
      globalItems.sort((a, b) => b.ts - a.ts);

      // 交错编排「全部实时热点」：先展示最新鲜的中文热点与硅谷高赞热议，同时穿插重磅模型深拆
      const interleavedLive = [];
      const maxLen = Math.max(cnItems.length, globalItems.length, openItems.length);
      for (let i = 0; i < maxLen; i++) {
        if (cnItems[i]) interleavedLive.push(cnItems[i]);
        if (globalItems[i]) interleavedLive.push(globalItems[i]);
        if (openItems[i]) interleavedLive.push(openItems[i]);
      }

      const curatedTagged = NEWS_DATA.map(x => ({ ...x, cat: "curated" }));
      ACTIVE_NEWS_FEED = [...interleavedLive, ...curatedTagged];

      // 自动用刚拉取回来的真实今日头条更新顶部「实时 AI 热点速览简报」！
      if (cnItems.length >= 2) {
        LIVE_DIGEST_DATA.cn_hot = cnItems.slice(0, 3).map(x => `[${x.sourceName}] ${x.title}`);
      }
      if (globalItems.length >= 2) {
        LIVE_DIGEST_DATA.global_hot = globalItems.slice(0, 3).map(x => `[${x.sourceName} · ${x.signal}] ${x.title}`);
      }
      if (openItems.length >= 2) {
        LIVE_DIGEST_DATA.open_hot = openItems.slice(0, 3).map(x => `[${x.signal}] ${x.title}`);
      }

      state.newsStats.cnCount = cnItems.length;
      state.newsStats.globalCount = globalItems.length;
      state.newsStats.openCount = openItems.length;
      state.newsStats.totalLive = totalFetched;
      state.newsStats.syncedAt = new Date().toTimeString().slice(0, 5);

      if (statusEl) {
        statusEl.textContent = `LIVE 已拉取 ${totalFetched} 条最新热点 · 量子位 / HN / TechCrunch / GitHub`;
      }
      const syncLbl = document.getElementById("digestSyncTimeLabel");
      if (syncLbl) syncLbl.textContent = `${state.newsStats.syncedAt} 实时拉取`;
      const allTab = document.getElementById("newsAllCountTab");
      if (allTab) allTab.textContent = `全部实时热点 (${ACTIVE_NEWS_FEED.length})`;

      renderDigest();
      renderNewsFeed();
      renderMeTab();
      if (manualTrigger) showToast(`🔥 已实时更新 ${totalFetched} 条国内外最新 AI 新闻热点！`);
    }
  } catch (_) {
    if (statusEl) statusEl.textContent = "当前展示内置前沿精选快讯（点此查看实时热点接口）";
  } finally {
    state.newsStats.syncing = false;
  }
}

function openNewsSourcesHubSheet() {
  const ns = state.newsStats;
  openSheet(`
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <span class="badge badge-coral">国内外 AI 热点新闻实时聚合引擎</span>
      <span class="tabular" style="font-size:10.5px;color:var(--ink-3)">${ns.syncedAt ? "更新于 " + ns.syncedAt : "实时直连"}</span>
    </div>
    <h3 style="font-size:15.5px;margin-top:8px;">突破单一模型更新，免 Key 实时直连 6 大权威新闻与社区热榜</h3>

    <div class="detail-block">
      <h4>1. 中文 AI 权威科技媒体 (本次命中 ${ns.cnCount} 条)</h4>
      <p>直连 <b>量子位 (QbitAI)</b>、<b>极客公园 (GeekPark)</b> 与 <b>开源中国 (OSChina)</b> 实时资讯流，第一时间获取国内大模型动态、AI 硬件发售与行业深度报道。</p>
    </div>

    <div class="detail-block">
      <h4>2. 硅谷媒体与全球极客高赞热榜 (本次命中 ${ns.globalCount} 条)</h4>
      <p>直连 <b>Hacker News Algolia 实时高赞 API</b>（过滤 >25 赞真实工程师热议）与 <b>TechCrunch AI 频道</b>，同步硅谷创投、OpenAI / Anthropic / 英伟达最新舆论热点。</p>
    </div>

    <div class="detail-block">
      <h4>3. GitHub 爆火开源项目 & HuggingFace 每日论文 (${ns.openCount} 条)</h4>
      <p>直连 <b>GitHub Search API</b> 抓取近 30 天星标飙升最快的开源 AI Agent 工具，以及 <b>Hugging Face Daily Papers</b> 每日高票科研突破。</p>
    </div>

    <button class="btn-block" id="manualResyncNewsBtn" type="button">↻ 立即重新抓取全网最新 AI 热点新闻</button>
  `);
}

function renderDigest() {
  const bullets = LIVE_DIGEST_DATA[state.digestTopic] || LIVE_DIGEST_DATA.cn_hot;
  document.getElementById("digestBulletList").innerHTML = bullets.map(b => `<li>${esc(b)}</li>`).join("");
}

function renderNewsFeed() {
  const list = ACTIVE_NEWS_FEED.filter(n => {
    if (state.newsCat === "all") return true;
    if (state.newsCat === "curated") return Boolean(n.isCurated);
    return n.cat === state.newsCat;
  });
  document.getElementById("newsFeedContainer").innerHTML = list.slice(0, 32).map((n, idx) => {
    const saved = state.bookmarks.has(n.id);
    return `
      <article class="card news-card ${idx === 0 ? "lead" : ""}">
        <div class="card-interactive" data-open-news="${esc(n.id)}">
          <div class="nc-top">
            <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
              <span class="badge ${n.signalCls}">${esc(n.signal)}</span>
              <span style="font-size:11px;font-weight:700;color:var(--ink-2)">${esc(n.vendor)}</span>
            </div>
            <span class="tabular" style="font-size:10px;color:var(--amber);font-weight:700;">${saved ? "★已藏" : (n.isLive ? "● LIVE" : "")}</span>
          </div>
          <h3 class="nc-title">${esc(n.title)}</h3>
          <div class="nc-body">${esc(state.voiceMode === "plain" ? n.plainBody : n.rawBody)}</div>
        </div>
        <div class="nc-links-row">
          <div style="display:flex;gap:5px;flex-wrap:wrap;">
            <button class="context-jump-chip" type="button" data-quick-lab="${esc(n.relLab)}">● ${esc(n.relLabText)}</button>
            <button class="context-jump-chip model-ref" type="button" data-open-model="${esc(n.relModelId)}">↗ ${esc(n.relModelText)}</button>
          </div>
          <button class="section-link" type="button" data-open-news="${esc(n.id)}">${n.link ? "详情/原文 →" : "拆解 →"}</button>
        </div>
      </article>
    `;
  }).join("");
}

/* 全球主流 AI 工具官方公开定价与汇率换算参考（符合微信小程序过审客观表述规范） */
function openOfficialSubPriceSheet() {
  const subs = [
    { app: "ChatGPT Plus / Pro", web: "Web 官方公开定价：$20 / $200 每月", ios: "移动端公开定价：约 $19.99/月 (折合人民币约 ¥142)", tip: "日常轻度问答用免费档即可；重度科研与高思考推理按需评估 API 按量计费。" },
    { app: "Claude Pro / Max", web: "Web 官方公开定价：$20 / $100~$200 每月", ios: "支持官方网页端与移动客户端同步使用", tip: "工程写码场景搭配 API 95% 提示词缓存读取，综合成本往往低于固定高阶月费。" },
    { app: "Google AI (Gemini + Veo)", web: "官方公开定价：$19.99/月 (含云端存储空间)", ios: "各地区商店按当地货币汇率折算公示", tip: "开发者测试 Gemini 与生图模型可优先体验 Google AI Studio 官方免费配额。" },
    { app: "国内主流大模型助手", web: "DeepSeek / 通义千问 / Kimi / 豆包 / 清言", ios: "微信小程序、网页与手机 App 均支持免费直连使用", tip: "国内日常办公、长文档总结与会议纪要优先用国产免费旗舰，零门槛且响应极快。" }
  ];
  openSheet(`
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <span class="badge badge-cyan">全球 AI 官方定价汇率参考</span>
      <span class="tabular" style="font-size:10.5px;color:var(--ink-3)">汇率参考 1 USD ≈ ¥7.10</span>
    </div>
    <h3 style="font-size:15.5px;margin-top:7px;">国内外主流 AI 官方公开订阅价与免费平替指南</h3>
    ${subs.map(s => `
      <div class="detail-block">
        <h4>${s.app}</h4>
        <p><b>公开定价：</b>${s.web}<br/><b>客户端说明：</b>${s.ios}<br/><span style="color:var(--emerald);font-weight:600">省钱建议：${s.tip}</span></p>
      </div>
    `).join("")}
    <button class="btn-block" type="button" data-close-sheet="1">知道了，返回小程序</button>
  `);
}
