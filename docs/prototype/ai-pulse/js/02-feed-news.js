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
    relModelText: "Nano Banana 3 档案",
    author: "小方格情报编辑部",
    paragraphs: [
      "过去的主流文生图模型在面对复杂多元素海报或中文排版需求时，往往直接进入像素去噪阶段，导致文字错乱、人物手指畸变或前景遮挡关系失真。",
      "2026 年 12 月 8 日发布的 Nano Banana 3 首次把“落笔前深度思考（Thinking-before-Rendering）”带入图像生成管线：模型会先在隐空间规划构图层次、文字位置与光照逻辑，再进行高分辨率渲染，单张带字商业海报的一次成片率显著提升。",
      "同日，Meta 放出的 Muse Ember 1.1 开放了 1M 上下文窗口的免费五模态配额，原生支持文字、图片、音频、视频与文档混合输入，为个人开发者和中小团队提供了极低门槛的多模态实验基座。",
      "实操建议：做电商海报、公众号头图或教育课件配图时，可以明确写出“先规划版式留白，再输出画面”的提示词结构；日常长文档/音视频理解测试则可优先白嫖 Muse Ember 1.1 的免费额度。"
    ]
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
    relModelText: "Qwen4 35B 档案",
    author: "小方格情报编辑部",
    paragraphs: [
      "超稀疏混合专家架构（MoE）正在彻底改写开源大模型的成本曲线。12 月 4 日开源的 Qwen4 35B-A3B 虽然总参数量达到 35B，但每生成一个 Token 仅激活 3B 参数，同时原生支持 1M 视觉与视频上下文，API 输入价格压低至 $0.024/M（约合人民币 1 毛 7 百万字）。",
      "几乎同一时间发布的 MiniMax M4 则走向了超大总参路线：总参数量高达 2.74 万亿，但推理时只唤醒 66B 专家网络，支持 1M 上下文与最高 524K 连续长文输出，在长篇创作与复杂代码库分析中表现亮眼。",
      "对普通团队而言，这意味着私有化部署多模态与长视频理解的显存门槛被直接砍半，单张消费级显卡或低成本云端算力就能跑起具备旗舰视野的开源模型。"
    ]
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
    relModelText: "GPT-6.2 Astra 全规格",
    author: "小方格情报编辑部",
    paragraphs: [
      "OpenAI 在 11 月 17 日推出的 GPT-6.2 系列分为 Astra（旗舰推理）与 Sol（高性价比主力）两档，全系升级至 1M 上下文窗口，约等于一次性完整读完一整套《三体》三部曲并进行跨章节推理。",
      "核心工程变化在于四档思考预算（low / medium / high / xhigh）与 /v1/responses 服务端状态续接：开发者可以根据问题难度动态分配思考深度，而多轮 Agent 对话不再需要客户端每次把几十万字历史重新上传。",
      "成本控制提示：开启提示词缓存后，缓存读取低至 $0.4/M（节省 95%）；但务必注意 high/xhigh 档会产生较长的隐藏思考 Token，建议采用“Sol 扛日常 85% 任务 + Astra 做终审兜底”的路由策略。"
    ]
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
    relModelText: "Gemini 4 Neon 档案",
    author: "小方格情报编辑部",
    paragraphs: [
      "11 月 18 日发布的 Gemini 4 Neon 在综合智力评测中拿到 62 分并列榜首，而 API 价格仅为 $3/$15（不到同级竞品的一半），成为当下综合智力与性价比极具竞争力的全模态旗舰。",
      "更值得关注的是其原生五模态能力：无需再拼接 Whisper 语音转写 + OpenCV 视频抽帧 + PDF 解析的脆弱胶水脚本，直接将原始视频、音频、长 PDF 丢进 1M 上下文窗口即可完成精准定位与总结。",
      "搭配 thinking_budget 硬预算上限控制以及 Veo 3.1 原生音画同步视频生成，内容创作者、教研团队和产品研发都能用极低延迟搭出端到端多模态工作流。"
    ]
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
    relModelText: "Claude Opus 5.5 档案",
    author: "小方格情报编辑部",
    paragraphs: [
      "Anthropic 在秋季密集完成了全产品线升级：从 9 月底的 Opus 5.5 / Sonnet 5.5，到 10 月主打极速低价的 Haiku 5.5（$0.1/$0.5），再到 11 月压轴的顶配 Fable 5.2，全系标配 1M 窗口与 Adaptive 自适应思考。",
      "在真实软件工程基准与长链路 Agent 执行中，Claude 系列依然保持着极低的指令漂移率与工具调用出错率，尤其适合跨几十个文件的大型重构与自动化排障。",
      "最佳实践：在团队编码代理中使用“Sonnet 5.5 做主控 + Haiku 5.5 跑并行检索与单测 + 显式 cache_control 锚点”，通常能把单日 Token 消耗压低 70% 以上。"
    ]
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
    relModelText: "DeepSeek V4.1 档案",
    author: "小方格情报编辑部",
    paragraphs: [
      "随着企业级 AI 应用从“单轮聊天框”演进为“多智能体协同网络”，业界在 Linux 基金会推动下清晰划定了 MCP 与 A2A 两套开放协议的边界。",
      "简单来说：MCP（Model Context Protocol）负责 L2 工具接入层，专门解决大模型连接数据库、文件系统、Git 仓库、ERP 接口等确定性工具的标准化问题；而 A2A（Agent-to-Agent）负责 L3 智能体协作层，让不同部门、不同框架构建的专职 Agent 通过 Agent Card 互相发现并异步派单。",
      "落地价值：开发者只需写一次标准 MCP Server，即可在各类 AI IDE、桌面助手与内部 Agent 平台间无缝复用，彻底告别为每个模型重复适配函数调用的泥潭。"
    ]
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
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#8217;|&rsquo;/g, "'")
    .replace(/&#8220;|&#8221;/g, "\"")
    .replace(/[\u2014\u2013]/g, " · ")
    .replace(/\s+/g, " ")
    .trim();
}

/* 从 RSS 原始 HTML 中提取保留段落结构的干净正文 */
function extractNewsParagraphs(rawHtml, title) {
  const html = String(rawHtml || "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<img[^>]*>/gi, "")
    .replace(/<\/(p|div|li|h[1-6]|blockquote|tr|section|article)>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<li[^>]*>/gi, "• ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, "\"")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#8217;|&rsquo;/g, "'")
    .replace(/&#8220;|&#8221;/g, "\"")
    .replace(/&#39;/g, "'")
    .replace(/:[a-z0-9_+\-]+:/gi, " ");

  const cleanTitle = String(title || "").trim();
  let lines = html
    .split(/\n+/)
    .map(s => s.replace(/\s+/g, " ").trim())
    .filter(s => s.length >= 8 && s !== cleanTitle && !/^(阅读原文|点击查看|来源|本文来自)[:：]?$/i.test(s));

  // 去重相邻完全一致的段落
  lines = lines.filter((line, idx) => idx === 0 || line !== lines[idx - 1]);

  // 如果原文是一整坨很长的单段，按句号智能切分为 2~4 段便于手机阅读
  if (lines.length === 1 && lines[0].length > 160) {
    const sentences = lines[0].split(/(?<=[。！？!?\.])\s*/).filter(Boolean);
    const grouped = [];
    let buf = "";
    sentences.forEach(st => {
      buf += (buf && !/[\u4e00-\u9fa5]$/.test(buf) ? " " : "") + st;
      if (buf.length >= 105) {
        grouped.push(buf.trim());
        buf = "";
      }
    });
    if (buf.trim()) grouped.push(buf.trim());
    if (grouped.length > 1) lines = grouped;
  }

  return lines.slice(0, 24);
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

/* 只在「标题里明确点名了某个模型」时才给出模型参数入口；猜不准就不挂，绝不硬凑关联 */
function inferNewsConnections(titleOnly) {
  const low = String(titleOnly || "").toLowerCase();
  let relModelId = "", relModelText = "", vendorKey = "";
  if (/\bclaude\b/.test(low)) {
    relModelId = "claude-opus-5.5"; relModelText = "查看 Claude 参数"; vendorKey = "anthropic";
  } else if (/\bgemini\b/.test(low)) {
    relModelId = "gemini-4-neon"; relModelText = "查看 Gemini 参数"; vendorKey = "google";
  } else if (/\bgpt[-\s]?\d/.test(low)) {
    relModelId = "gpt-6.2-astra"; relModelText = "查看 GPT 参数"; vendorKey = "openai";
  } else if (/deepseek/.test(low)) {
    relModelId = "deepseek-v4-pro"; relModelText = "查看 DeepSeek 参数"; vendorKey = "deepseek_cn";
  } else if (/qwen|千问/.test(low)) {
    relModelId = "qwen4-35b-a3b"; relModelText = "查看 Qwen 参数"; vendorKey = "deepseek_cn";
  } else if (/anthropic/.test(low)) {
    vendorKey = "anthropic";
  } else if (/openai|chatgpt/.test(low)) {
    vendorKey = "openai";
  } else if (/google|deepmind/.test(low)) {
    vendorKey = "google";
  }
  if (relModelId && typeof getModelById === "function" && !getModelById(relModelId)) {
    relModelId = ""; relModelText = "";
  }
  return { relModelId, relModelText, vendorKey };
}

/* 清洗 RSS 摘要：去掉 :loudspeaker: 这类表情短码、重复标题与多余空白，截成两行能读完的长度 */
function cleanNewsSummary(desc, title, maxLen) {
  let s = String(desc || "")
    .replace(/:[a-z0-9_+\-]+:/gi, " ")
    .replace(/\[[^\]]{0,4}\]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const t = String(title || "").trim();
  if (t && s.startsWith(t)) s = s.slice(t.length).trim();
  s = s.replace(/^[【\[][^】\]]*[】\]]\s*/, "").replace(/^[：:·\s]+/, "");
  const lim = maxLen || 90;
  if (s.length > lim) s = s.slice(0, lim).replace(/[，,。.\s]+$/, "") + "…";
  return s;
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
        const rawBody = it.content || it.description || "";
        const desc = stripHtmlTags(rawBody);
        if (!title) return;
        if (filterAiOnly && !/AI|大模型|智能|模型|ChatGPT|Claude|OpenAI|Gemini|DeepSeek|算力|芯片|机器人|谷歌|英伟达|Agent|开源/i.test(title + " " + desc)) return;
        const conn = inferNewsConnections(title);
        const paragraphs = extractNewsParagraphs(rawBody, title);
        const totalChars = paragraphs.reduce((acc, p) => acc + p.length, 0);
        cnItems.push({
          id: `live_cn_${sourceName}_${idx}_${title.slice(0, 8)}`,
          cat: "cn_live",
          isLive: true,
          lang: "zh",
          sourceName: sourceName,
          author: stripHtmlTags(it.author || "") || sourceName,
          pubDateText: String(it.pubDate || "").slice(0, 16),
          vendorKey: conn.vendorKey,
          vendor: `${sourceName} · ${formatRelTime(it.pubDate)}`,
          signal: "",
          signalCls: "badge-coral",
          title: title,
          summary: cleanNewsSummary(desc, title, 88),
          paragraphs: paragraphs,
          readMins: Math.max(1, Math.ceil(totalChars / 320)),
          link: it.link,
          ts: Date.parse(String(it.pubDate || "").replace(" ", "T")) || (Date.now() - idx * 600000),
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
        const rawBody = it.content || it.description || "";
        const desc = stripHtmlTags(rawBody);
        const conn = inferNewsConnections(title);
        const paragraphs = extractNewsParagraphs(rawBody, title);
        globalItems.push({
          id: `live_tc_${idx}_${title.slice(0, 8)}`,
          cat: "global_live",
          isLive: true,
          lang: "en",
          sourceName: "TechCrunch",
          author: stripHtmlTags(it.author || "") || "TechCrunch AI",
          pubDateText: String(it.pubDate || "").slice(0, 16),
          vendorKey: conn.vendorKey,
          vendor: `TechCrunch · ${formatRelTime(it.pubDate)}`,
          signal: "",
          signalCls: "badge-cyan",
          title: title,
          summary: cleanNewsSummary(desc, title, 120),
          paragraphs: paragraphs,
          readMins: Math.max(1, Math.ceil(desc.length / 450)),
          link: it.link,
          ts: Date.parse(String(it.pubDate || "").replace(" ", "T")) || (Date.now() - idx * 900000),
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
        const hnDiscussUrl = `https://news.ycombinator.com/item?id=${h.objectID}`;
        globalItems.push({
          id: `live_hn_${h.objectID || idx}`,
          cat: "global_live",
          isLive: true,
          lang: "en",
          sourceName: "Hacker News",
          author: h.author ? `@${h.author}` : "HN 社区",
          vendorKey: conn.vendorKey,
          vendor: `Hacker News · ${formatRelTime(h.created_at_i)}`,
          signal: `HN ${h.points || 0} 赞`,
          signalCls: "badge-amber",
          title: title,
          summary: `${h.num_comments || 0} 条全球工程师热议`,
          paragraphs: [
            `该主题正在 Hacker News 首页热议，当前已获得 ${h.points || 0} 个社区赞同与 ${h.num_comments || 0} 条工程师评论。`,
            `由社区成员 ${h.author || "开发者"} 提交分享，讨论通常涵盖底层架构权衡、真实落地踩坑与开源替代方案，适合点击下方「直达原文」或前往讨论串围观。`
          ],
          readMins: 2,
          link: hnUrl,
          discussLink: hnDiscussUrl,
          ts: (h.created_at_i ? h.created_at_i * 1000 : Date.now()),
          relModelId: conn.relModelId,
          relModelText: conn.relModelText
        });
      });
    }

    // 3. 解析 GitHub 近期爆火 AI 开源项目与 Hugging Face 每日热门论文
    if (ghRes.status === "fulfilled" && ghRes.value.ok) {
      const j = await ghRes.value.json();
      (j.items || []).slice(0, 5).forEach(repo => {
        const desc = stripHtmlTags(repo.description || "");
        const stars = Number(repo.stargazers_count || 0).toLocaleString();
        const forks = Number(repo.forks_count || 0).toLocaleString();
        openItems.push({
          id: `live_gh_${repo.id}`,
          cat: "github_hf",
          isLive: true,
          lang: /[\u4e00-\u9fa5]/.test(desc) ? "zh" : "en",
          sourceName: "GitHub",
          author: (repo.owner && repo.owner.login) || "GitHub",
          vendorKey: "",
          vendor: `GitHub · ${repo.language || "开源"}`,
          signal: `⭐ ${stars}`,
          signalCls: "badge-emerald",
          title: repo.full_name,
          summary: cleanNewsSummary(desc, "", 100) || "作者未填写项目简介",
          paragraphs: [
            desc || "该项目为近期 GitHub 上星标快速飙升的开源 AI / Agent 仓库。",
            `仓库实时指标：⭐ ${stars} Stars · 🍴 ${forks} Forks · 主要语言：${repo.language || "多语言"} · 开源协议：${(repo.license && repo.license.spdx_id) || "详见仓库 LICENSE"}。`,
            "你可以点击下方「⚡ 试跑与分析仓库」，直接进入小方格沙箱拆解它的目录结构、核心代码与运行方式。"
          ],
          readMins: 2,
          link: repo.html_url,
          ts: Date.parse(repo.pushed_at) || Date.now(),
          relModelId: "",
          relModelText: ""
        });
      });
    }

    if (hfRes.status === "fulfilled" && hfRes.value.ok) {
      const arr = await hfRes.value.json();
      (Array.isArray(arr) ? arr : []).slice(0, 4).forEach((p, idx) => {
        const title = stripHtmlTags(p.title || (p.paper && p.paper.title));
        const aiSum = stripHtmlTags((p.paper && p.paper.ai_summary) || p.summary || "");
        const upvotes = (p.paper && p.paper.upvotes) || 10;
        const pid = (p.paper && p.paper.id) || idx;
        openItems.push({
          id: `live_hf_${pid}`,
          cat: "github_hf",
          isLive: true,
          lang: "en",
          sourceName: "HF 论文",
          author: "Hugging Face Daily Papers",
          vendorKey: "",
          vendor: `Hugging Face 论文 · ${formatRelTime(p.publishedAt)}`,
          signal: `论文 ▲${upvotes}`,
          signalCls: "badge-cyan",
          title: title,
          summary: cleanNewsSummary(aiSum, title, 120),
          paragraphs: extractNewsParagraphs(aiSum || "入选 Hugging Face Daily Papers 今日高票前沿科研论文。", title),
          readMins: 3,
          link: `https://huggingface.co/papers/${pid}`,
          ts: Date.parse(p.publishedAt) || Date.now(),
          relModelId: "",
          relModelText: ""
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

      const curatedTagged = NEWS_DATA.map(x => ({ ...x, cat: "curated", lang: "zh" }));
      ACTIVE_NEWS_FEED = [...interleavedLive, ...curatedTagged];

      // 自动用刚拉取回来的真实今日头条更新顶部「实时 AI 热点速览简报」！
      if (cnItems.length >= 2) {
        LIVE_DIGEST_DATA.cn_hot = cnItems.slice(0, 3).map(x => `[${x.sourceName}] ${x.title}`);
      }
      if (globalItems.length >= 2) {
        LIVE_DIGEST_DATA.global_hot = globalItems.slice(0, 3).map(x => `[${x.signal || x.sourceName}] ${x.title}`);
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
      if (allTab) allTab.textContent = `全部 (${ACTIVE_NEWS_FEED.length})`;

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
  document.getElementById("newsFeedContainer").innerHTML = list.slice(0, 32).map(n => {
    const saved = state.bookmarks.has(n.id);
    const summary = getNewsSummary(n);
    const hasModel = n.relModelId && getModelById(n.relModelId);
    const isGithubRepo = n.sourceName === "GitHub" && /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(n.title || "");
    return `
      <article class="card news-card news-card-clean" data-open-news="${esc(n.id)}">
        <div class="ncc-meta">
          <span class="ncc-source">${esc(n.vendor)}</span>
          ${n.lang === "en" ? `<span class="ncc-lang">英文</span>` : ""}
        </div>
        <h3 class="ncc-title">${esc(n.title)}</h3>
        ${summary ? `<p class="ncc-summary">${esc(summary)}</p>` : ""}
        <div class="ncc-foot">
          ${n.isLive ? `<span class="ncc-signal">${esc(n.signal || "")}</span>` : `<span class="ncc-signal ncc-signal-curated">编辑精选</span>`}
          <div class="ncc-actions">
            ${isGithubRepo ? `<button class="ncc-btn on" type="button" data-jump-oss="${esc(n.title)}">⚡ 试跑分析</button>` : ""}
            ${hasModel ? `<button class="ncc-btn" type="button" data-open-model="${esc(n.relModelId)}">${esc(n.relModelText || "查看模型参数")}</button>` : ""}
            <button class="ncc-btn ${saved ? "on" : ""}" type="button" data-toggle-save="${esc(n.id)}">${saved ? "★ 已收藏" : "☆ 收藏"}</button>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

function getNewsSummary(n) {
  if (n.summary !== undefined) return n.summary;
  return String(n.plainBody || "").replace(/^说人话[：:]\s*/, "");
}

/* ================= 独立全屏文章详情二级页（含完整正文、AI 速览、字号调节、阅读笔记、延伸阅读） ================= */
const NEWS_NOTES_KEY = "fungrid_news_notes_v1";
state.newsDetailId = "";
state.newsFontScale = 1; // 0: 紧凑, 1: 标准, 2: 大字

function loadNewsNotes() {
  try {
    const raw = localStorage.getItem(NEWS_NOTES_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (_) {
    return {};
  }
}
function saveNewsNote(newsId, text) {
  const map = loadNewsNotes();
  const clean = String(text || "").trim();
  if (!clean) delete map[newsId];
  else map[newsId] = { text: clean, updatedAt: new Date().toLocaleString("zh-CN", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" }) };
  try { localStorage.setItem(NEWS_NOTES_KEY, JSON.stringify(map)); } catch (_) {}
}

function buildNewsTakeaways(item) {
  const out = [];
  if (item.hypeScore) out.push(item.hypeScore);
  if (item.impact) out.push(item.impact);
  if (item.rawBody) out.push(item.rawBody);
  if (!out.length) {
    const sum = getNewsSummary(item);
    if (sum) out.push(sum);
    if (item.sourceName === "开源中国") {
      out.push("来源为开源中国 (OSChina) 实时开源与技术资讯，聚焦国产开源生态、开发者工具与大模型落地实践。");
    } else if (item.sourceName === "量子位" || item.sourceName === "极客公园") {
      out.push(`来源为国内前沿科技媒体「${item.sourceName}」实时快讯，适合快速把握国内 AI 产品与行业趋势。`);
    } else if (item.lang === "en") {
      out.push("该篇为海外一手英文资讯源，已为你保留完整原始段落，点击底部按钮可直达原站阅读或收藏留档。");
    }
  }
  return out.slice(0, 3);
}

function renderNewsDetailPage() {
  const page = document.getElementById("newsDetailPage");
  if (!page) return;
  const item = ACTIVE_NEWS_FEED.find(n => n.id === state.newsDetailId);
  if (!item) {
    page.classList.remove("open");
    page.setAttribute("aria-hidden", "true");
    return;
  }

  const isSaved = state.bookmarks.has(item.id);
  const hasModel = item.relModelId && typeof getModelById === "function" && getModelById(item.relModelId);
  const isGithubRepo = item.sourceName === "GitHub" && /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(item.title || "");
  const paragraphs = (Array.isArray(item.paragraphs) && item.paragraphs.length)
    ? item.paragraphs
    : [getNewsSummary(item) || "该资讯源仅提供标题与原文外链，可点击下方按钮直达原文页面阅读完整图文内容。"];
  const isShortRssOnly = item.isLive && paragraphs.join("").length < 130 && item.sourceName !== "Hacker News" && item.sourceName !== "GitHub";
  const takeaways = buildNewsTakeaways(item);
  const notesMap = loadNewsNotes();
  const curNote = notesMap[item.id] || null;
  const fontCls = state.newsFontScale === 2 ? "font-lg" : state.newsFontScale === 0 ? "font-sm" : "font-md";
  const fontLabel = state.newsFontScale === 2 ? "特大字" : state.newsFontScale === 0 ? "紧凑" : "标准字";

  // 延伸阅读：优先同分类或同来源的其他 3 篇文章
  const related = ACTIVE_NEWS_FEED
    .filter(n => n.id !== item.id)
    .sort((a, b) => {
      const scoreA = (a.sourceName === item.sourceName ? 2 : 0) + (a.cat === item.cat ? 1 : 0);
      const scoreB = (b.sourceName === item.sourceName ? 2 : 0) + (b.cat === item.cat ? 1 : 0);
      return scoreB - scoreA;
    })
    .slice(0, 3);

  page.innerHTML = `
    <header class="nd-head">
      <button class="cm-sub-back" type="button" data-close-news-detail="1">‹ 返回</button>
      <span class="nd-head-source">${esc(item.sourceName || "情报详情")}</span>
      <div class="nd-head-actions">
        <button class="nd-tool-btn" type="button" data-nd-font-cycle="1" title="切换正文字号">${fontLabel}</button>
        <button class="nd-tool-btn ${isSaved ? "on" : ""}" type="button" data-toggle-save="${esc(item.id)}">${isSaved ? "★ 已藏" : "☆ 收藏"}</button>
      </div>
    </header>
    <div class="nd-scroll" id="newsDetailScroll">
      <article class="nd-article ${fontCls}">
        <div class="nd-meta-row">
          <span class="badge ${esc(item.signalCls || "badge-neutral")}">${esc(item.signal || item.sourceName || "编辑精选")}</span>
          <span>${esc(item.vendor)}</span>
          <span>约 ${item.readMins || 2} 分钟读完</span>
          ${item.lang === "en" ? `<span class="ncc-lang">英文原文</span>` : ""}
        </div>

        <h1 class="nd-title">${esc(item.title)}</h1>
        ${item.author ? `<div class="nd-byline">作者 / 来源：${esc(item.author)}${item.pubDateText ? ` · ${esc(item.pubDateText)}` : ""}</div>` : ""}

        <section class="nd-takeaway-card">
          <div class="nd-takeaway-head">
            <strong>30 秒核心速览</strong>
            <span>AI 结构化提炼</span>
          </div>
          <ul>
            ${takeaways.map(t => `<li>${esc(t)}</li>`).join("")}
          </ul>
        </section>

        <section class="nd-body">
          ${paragraphs.map(p => `<p>${esc(p)}</p>`).join("")}
          ${isShortRssOnly ? `
            <div class="nd-rss-notice">
              <strong>提示：该媒体 RSS 接口仅输出了文章导语</strong>
              <p>完整配图、代码示例与评论区请点击下方「在浏览器阅读原文」直接查看原站完整内容。</p>
            </div>
          ` : ""}
        </section>

        <section class="nd-action-bar">
          ${item.link ? `<a class="nd-btn-primary" href="${esc(item.link)}" target="_blank" rel="noopener noreferrer">在浏览器阅读原文 ↗</a>` : ""}
          ${item.link ? `<button class="nd-btn-ghost" type="button" data-wx-copy-link="${esc(item.link)}">复制原文链接</button>` : ""}
          ${item.discussLink ? `<a class="nd-btn-ghost" href="${esc(item.discussLink)}" target="_blank" rel="noopener noreferrer">查看 HN 讨论串 ↗</a>` : ""}
          ${isGithubRepo ? `<button class="nd-btn-accent" type="button" data-nd-jump-oss="${esc(item.title)}">⚡ 进入沙箱试跑与源码拆解</button>` : ""}
          ${hasModel ? `<button class="nd-btn-accent" type="button" data-nd-open-model="${esc(item.relModelId)}">${esc(item.relModelText || "查看关联模型档案")} ›</button>` : ""}
          ${item.relLab ? `<button class="nd-btn-ghost" type="button" data-nd-open-lab="${esc(item.relLab)}">${esc(item.relLabText || "进入关联互动图解")} ›</button>` : ""}
        </section>

        <section class="nd-note-card">
          <div class="nd-note-head">
            <strong>我的阅读笔记</strong>
            <span>${curNote ? `已保存 · ${esc(curNote.updatedAt)}` : "仅保存在本机"}</span>
          </div>
          <textarea id="ndNoteInput" rows="2" placeholder="记一句灵感、团队可落地思路或待验证的问题...">${esc(curNote ? curNote.text : "")}</textarea>
          <div class="nd-note-foot">
            <span class="nd-note-hint">保存后自动归档到当前文章</span>
            <div style="display:flex;gap:6px;">
              ${curNote ? `<button class="nd-mini-btn" type="button" data-nd-clear-note="${esc(item.id)}">清空</button>` : ""}
              <button class="nd-mini-btn primary" type="button" data-nd-save-note="${esc(item.id)}">保存笔记</button>
            </div>
          </div>
        </section>

        ${related.length ? `
          <section class="nd-related">
            <div class="nd-related-title">继续延伸阅读</div>
            <div class="nd-related-list">
              ${related.map(r => `
                <button class="nd-related-item" type="button" data-nd-switch="${esc(r.id)}">
                  <span class="nd-related-meta">${esc(r.vendor)}</span>
                  <strong>${esc(r.title)}</strong>
                </button>
              `).join("")}
            </div>
          </section>
        ` : ""}
      </article>
    </div>
  `;

  page.classList.add("open");
  page.setAttribute("aria-hidden", "false");
  const scroller = document.getElementById("newsDetailScroll");
  if (scroller) scroller.scrollTop = 0;
}

function openNewsDetailPage(newsId) {
  const item = ACTIVE_NEWS_FEED.find(n => n.id === newsId);
  if (!item) return;
  state.newsDetailId = newsId;
  renderNewsDetailPage();
}

function closeNewsDetailPage() {
  if (!state.newsDetailId) return;
  state.newsDetailId = "";
  const page = document.getElementById("newsDetailPage");
  if (page) {
    page.classList.remove("open");
    page.setAttribute("aria-hidden", "true");
  }
}

document.addEventListener("click", e => {
  if (e.target.closest("[data-close-news-detail]")) {
    closeNewsDetailPage();
    return;
  }
  if (e.target.closest("[data-nd-font-cycle]")) {
    state.newsFontScale = (state.newsFontScale + 1) % 3;
    renderNewsDetailPage();
    return;
  }
  const sw = e.target.closest("[data-nd-switch]");
  if (sw) {
    openNewsDetailPage(sw.dataset.ndSwitch);
    return;
  }
  const saveNoteBtn = e.target.closest("[data-nd-save-note]");
  if (saveNoteBtn) {
    const inp = document.getElementById("ndNoteInput");
    saveNewsNote(saveNoteBtn.dataset.ndSaveNote, inp ? inp.value : "");
    renderNewsDetailPage();
    showToast("阅读笔记已保存");
    return;
  }
  const clearNoteBtn = e.target.closest("[data-nd-clear-note]");
  if (clearNoteBtn) {
    saveNewsNote(clearNoteBtn.dataset.ndClearNote, "");
    renderNewsDetailPage();
    showToast("已清空该篇笔记");
    return;
  }
  const jumpOss = e.target.closest("[data-nd-jump-oss]");
  if (jumpOss) {
    closeNewsDetailPage();
    if (typeof jumpToOssSandbox === "function") jumpToOssSandbox(jumpOss.dataset.ndJumpOss);
    return;
  }
  const openModelBtn = e.target.closest("[data-nd-open-model]");
  if (openModelBtn) {
    closeNewsDetailPage();
    if (typeof openModelDetail === "function") openModelDetail(openModelBtn.dataset.ndOpenModel);
    return;
  }
  const openLabBtn = e.target.closest("[data-nd-open-lab]");
  if (openLabBtn) {
    closeNewsDetailPage();
    if (typeof openLab === "function") openLab(openLabBtn.dataset.ndOpenLab);
    return;
  }
  // 详情页内点击收藏后同步更新顶部按钮文案
  if (e.target.closest("#newsDetailPage [data-toggle-save]")) {
    setTimeout(() => { if (state.newsDetailId) renderNewsDetailPage(); }, 0);
  }
});

window.openNewsDetailPage = openNewsDetailPage;
window.closeNewsDetailPage = closeNewsDetailPage;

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
