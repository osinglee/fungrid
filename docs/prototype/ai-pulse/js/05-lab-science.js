"use strict";
/* 模块 05：Tab 2 实验室 · AI 演进史、思考等级神经树、四模态引擎、协议流向与 MoE 动画 */

/* ================= 5. 实验室互动科普关卡与演进史 ================= */
const ERA_DATA = [
  { year: "2017", title: "Transformer 诞生", short: "自注意力取代循环网络，解锁大规模并行训练", detail: "《Attention Is All You Need》发表，摆脱 RNN 逐词串行瓶颈，让海量算力并行吞吐全网语料成为现实。" },
  { year: "2020", title: "GPT-3 与涌现法则", short: "千亿参数验证 Scaling Law 上下文少样本学习", detail: "证明参数、数据与算力同步放大后，仅凭提示词上下文即可涌现翻译、代码与推理能力。" },
  { year: "2022.11", title: "RLHF 对齐引爆对话", short: "人类反馈强化学习让基座听懂日常意图", detail: "通过指令微调与 RLHF 对齐，基座续写模型蜕变为能遵循复杂人类意图的通用对话助手。" },
  { year: "2024", title: "DiT 统一多模态时空", short: "Transformer 接管 2D 图像与 3D 视频生成", detail: "把图像和视频切分成时空 Patch 喂给扩散 Transformer，隐式习得三维透视与物理运动规律。" },
  { year: "2025", title: "RL 慢思考推理跃迁", short: "算力重心拓展至推理期思维链搜索与剪枝纠错", detail: "模型学会在吐出首字前先花数千 Token 试错反证与回溯剪枝，数学与软件工程能力产生质变。" },
  { year: "2026", title: "分级思考 + 超稀疏 MoE", short: "四档思考控制、95%缓存与 MCP/A2A 生态定局", detail: "GPT-6.2 / Claude 5.5 / Gemini 4 与万亿超稀疏开源 MoE 并驾齐驱，MCP 与 A2A 完成工具与跨智能体协议标准化。" }
];

function renderEraTimeline() {
  document.getElementById("eraTimelineRail").innerHTML = ERA_DATA.map((e, i) => `
    <button class="card card-interactive era-node" data-era-idx="${i}" type="button">
      <span class="era-year">${e.year}</span>
      <strong>${e.title}</strong>
      <p>${e.short}</p>
    </button>
  `).join("");
}

const INLINE_EFFORT_META = [
  { tag: "Off · 直觉抢答", ttft: "0.4 s", share: "0% (0 Tok)", acc: "24%", col: "var(--coral)" },
  { tag: "Low · 单路浅层", ttft: "1.4 s", share: "75% (950 Tok)", acc: "58%", col: "var(--amber)" },
  { tag: "Medium · 分支回溯", ttft: "3.8 s", share: "92% (4.2K Tok)", acc: "91%", col: "var(--emerald)" },
  { tag: "High · 多路反证", ttft: "9.4 s", share: "97% (12.6K Tok)", acc: "98%", col: "var(--emerald)" },
  { tag: "Max / xHigh · 穷举", ttft: "19.2 s", share: "99% (28.4K Tok)", acc: "99%", col: "var(--emerald)" }
];

function buildCompactTree(levelIdx, wrong) {
  const nodes = [{ id: 0, x: 34, y: 80, l: "输入", t: "root", a: 0 }];
  const edges = [];
  if (levelIdx === 0) {
    nodes.push({ id: 1, x: 304, y: 80, l: wrong ? "踩坑直出" : "秒回", t: wrong ? "prune" : "final", a: 0.25 });
    edges.push({ f: 0, to: 1, t: wrong ? "prune" : "final", a: 0.1 });
  } else if (levelIdx === 1) {
    nodes.push({ id: 1, x: 128, y: 80, l: "浅层提取", t: "think", a: 0.2 }, { id: 2, x: 218, y: 80, l: "线性试算", t: "think", a: 0.48 }, { id: 3, x: 306, y: 80, l: wrong ? "次优解" : "输出", t: wrong ? "prune" : "final", a: 0.78 });
    edges.push({ f: 0, to: 1, t: "think", a: 0.1 }, { f: 1, to: 2, t: "think", a: 0.36 }, { f: 2, to: 3, t: wrong ? "prune" : "final", a: 0.64 });
  } else if (levelIdx === 2) {
    nodes.push(
      { id: 1, x: 102, y: 80, l: "拆解约束", t: "think", a: 0.14 },
      { id: 2, x: 184, y: 38, l: "假设 A", t: "think", a: 0.3 },
      { id: 3, x: 252, y: 38, l: "✕ 剪枝", t: "prune", a: 0.48 },
      { id: 4, x: 184, y: 122, l: "回溯路径 B", t: "final", a: 0.6 },
      { id: 5, x: 308, y: 80, l: "解锁首字", t: "final", a: 0.88 }
    );
    edges.push({ f: 0, to: 1, t: "think", a: 0.08 }, { f: 1, to: 2, t: "think", a: 0.22 }, { f: 2, to: 3, t: "prune", a: 0.4 }, { f: 1, to: 4, t: "final", a: 0.54 }, { f: 4, to: 5, t: "final", a: 0.76 });
  } else {
    const isMax = levelIdx === 4;
    nodes.push(
      { id: 1, x: 92, y: 80, l: "全局建模", t: "think", a: 0.1 },
      { id: 2, x: 168, y: 30, l: "支路 A", t: "think", a: 0.22 },
      { id: 3, x: 238, y: 26, l: "✕ 反例证伪", t: "prune", a: 0.38 },
      { id: 4, x: 168, y: 80, l: "支路 B", t: "final", a: 0.28 },
      { id: 5, x: 242, y: 80, l: isMax ? "形式化复核" : "交叉验算", t: "final", a: 0.6 },
      { id: 6, x: 168, y: 132, l: "支路 C", t: "think", a: 0.34 },
      { id: 7, x: 238, y: 136, l: isMax ? "压力测试" : "✕ 淘汰", t: isMax ? "think" : "prune", a: 0.52 },
      { id: 8, x: 310, y: 80, l: "终审输出", t: "final", a: 0.9 }
    );
    edges.push({ f: 0, to: 1, t: "think", a: 0.05 }, { f: 1, to: 2, t: "think", a: 0.16 }, { f: 2, to: 3, t: "prune", a: 0.3 }, { f: 1, to: 4, t: "final", a: 0.22 }, { f: 4, to: 5, t: "final", a: 0.48 }, { f: 1, to: 6, t: "think", a: 0.26 }, { f: 6, to: 7, t: isMax ? "think" : "prune", a: 0.44 }, { f: 5, to: 8, t: "final", a: 0.78 });
    if (isMax) edges.push({ f: 7, to: 8, t: "think", a: 0.8 });
  }
  return { nodes, edges };
}

function renderTreeOnCanvas(canvas, W, H, levelIdx, progress, isWrong) {
  if (!canvas) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== W * dpr || canvas.height !== H * dpr) {
    canvas.width = W * dpr; canvas.height = H * dpr;
  }
  const ctx = canvas.getContext("2d");
  ctx.save(); ctx.scale(dpr, dpr); ctx.clearRect(0, 0, W, H);

  const scaleY = H / 160, scaleX = W / 342;
  const g = buildCompactTree(levelIdx, isWrong);
  const map = {};
  g.nodes.forEach(n => { map[n.id] = { ...n, sx: n.x * scaleX, sy: n.y * scaleY }; });

  ctx.strokeStyle = "rgba(15, 23, 36, 0.15)";
  ctx.setLineDash([4, 4]);
  ctx.beginPath(); ctx.moveTo(278 * scaleX, 10); ctx.lineTo(278 * scaleX, H - 10); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#788496"; ctx.font = "600 9.5px ui-monospace, monospace";
  ctx.fillText("TTFT门禁", 282 * scaleX, 20);

  g.edges.forEach(e => {
    if (progress < e.a) return;
    const n1 = map[e.f], n2 = map[e.to];
    const lp = Math.min(1, (progress - e.a) / 0.18);
    ctx.strokeStyle = e.t === "prune" ? "rgba(201,59,43,0.72)" : e.t === "final" ? "rgba(14,122,90,0.82)" : "rgba(200,90,27,0.72)";
    ctx.lineWidth = e.t === "final" ? 2.2 : 1.6;
    ctx.beginPath(); ctx.moveTo(n1.sx, n1.sy); ctx.lineTo(n1.sx + (n2.sx - n1.sx) * lp, n1.sy + (n2.sy - n1.sy) * lp); ctx.stroke();
    if (lp >= 1 && e.t !== "prune") {
      const pt = (state.animTick * 0.026 + e.f * 0.27) % 1;
      ctx.fillStyle = e.t === "final" ? "#0E7A5A" : "#C85A1B";
      ctx.beginPath(); ctx.arc(n1.sx + (n2.sx - n1.sx) * pt, n1.sy + (n2.sy - n1.sy) * pt, 2.8, 0, Math.PI * 2); ctx.fill();
    }
  });

  g.nodes.forEach(raw => {
    if (progress < raw.a) return;
    const n = map[raw.id];
    ctx.fillStyle = n.t === "prune" ? "#FDEEEC" : n.t === "final" ? "#EAF7F2" : "#FFFFFF";
    ctx.strokeStyle = n.t === "root" ? "#0B7294" : n.t === "prune" ? "#C93B2B" : n.t === "final" ? "#0E7A5A" : "#C85A1B";
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(n.sx, n.sy, 8.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = n.t === "prune" ? "#B83223" : "#111822";
    ctx.font = "600 9.8px -apple-system, PingFang SC, sans-serif";
    const tw = ctx.measureText(n.l).width;
    const lx = Math.min(W - tw - 4, Math.max(4, n.sx - tw / 2));
    const ly = n.sy > H * 0.68 ? n.sy + 19 : n.sy - 12;
    ctx.fillText(n.l, lx, ly);
  });
  ctx.restore();
}

const PROTO_LAB_DUELS = {
  mcp_a2a: {
    aTitle: "MCP 协议 (Agent 纵向调确定性工具/数据库)",
    aCode: `{ "jsonrpc": "2.0", "method": "tools/call",\n  "params": { <span class="tok-hl">"name": "postgres_query"</span>, "arguments": {...} } }`,
    bTitle: "A2A 协议 (Agent 横向派单给远端独立智能体)",
    bCode: `// 先读 /.well-known/agent.json 名片，再异步派发任务\n{ "method": "tasks/send", "params": { <span class="tok-hl">"message": "完成合规终审"</span> } }`,
    rule: "一句话区分：被调方没有自主思考意识（查 SQL、读文件）用 MCP；被调方是另一个自带私有模型与权限边界的专职智能体用 A2A。"
  },
  chat_resp: {
    aTitle: "传统 Chat Completions (客户端每次全量背历史重传)",
    aCode: `{ "messages": [ /* 每次往返重传全部 20 轮对话与工具结果 */ ] }`,
    bTitle: "OpenAI Responses API (服务端状态托管 + 四档 Effort)",
    bCode: `{ <span class="tok-hl">"previous_response_id": "resp_89a"</span>,\n  <span class="tok-hl">"reasoning": { "effort": "high" }</span>, "input": "继续排查" }`,
    rule: "演进本质：从早期无状态单次续写接口，升级为替客户端托管多轮状态与内置检索循环的 GPT-6.2 原生接口。"
  },
  chat_msg: {
    aTitle: "通用兼容扁平消息格式",
    aCode: `{ "messages": [{ "role": "system", "content": "长规范..." }] }`,
    bTitle: "Anthropic Messages (显式 95% 缓存锚点 + Adaptive 思考)",
    bCode: `{ <span class="tok-hl">"thinking": { "type": "adaptive" }</span>,\n  "system": [{ "text": "...", <span class="tok-hl">"cache_control": {"type":"ephemeral"}</span> }] }`,
    rule: "控制粒度：Messages API 把思考块与缓存断点设计为结构化一等公民，挂载百万字代码库成本极度可控。"
  },
  fc_mcp: {
    aTitle: "传统私有胶水 (N个客户端 × M个数据源 = 重复写 N×M 套)",
    aCode: `"tools": [{ "type": "function", "function": { "name": "..." } }]`,
    bTitle: "标准 MCP Server (写 1 套服务，所有 AI 软件即插即用)",
    bCode: `// Cursor / Claude / 自研网关连接同一远程 OAuth2.1 MCP 服务\nPOST /mcp -> tools/list & tools/call`,
    rule: "生态统一：MCP 就像电脑外设的 USB-C 标准插口，彻底终结了每换一家大模型就要重写工具插件的历史。"
  }
};

const ARCH_RECIPES = {
  ide: [
    { step: "模型组合", val: "Claude Sonnet 5.5 / GPT-6.2 Sol ($2/$10) + Qwen4 35B 实时补全" },
    { step: "思考与缓存", val: "日常开 Medium 思考，对项目目录树打 cache_control 省 95% 缓读费" },
    { step: "协议选型", val: "纯 MCP 接入本地文件、Git 与调试库（无需引入 A2A）" }
  ],
  enterprise: [
    { step: "分级漏斗", val: "DeepSeek V4.1 Flash 意图分发，疑难节点动态切 Astra / Opus 5.5" },
    { step: "跨组协同", val: "A2A 协议！客服 Agent 异步派单给财务/法务 Agent，隔离私有提示词" },
    { step: "部门工具", val: "各部门 Agent 内部各自通过远程 OAuth 2.1 MCP 查本部门 ERP 库" }
  ],
  companion: [
    { step: "核心模态", val: "原生端到端语音 Omni 流 (300ms 随时打断) + Gemini 4 Hydrogen 五模态理解" },
    { step: "后台降本", val: "对话结束后异步用 $0.024/M 的 Qwen4 35B A3B 提炼长期记忆归档" }
  ]
};

const LAB_THINK_TASKS = {
  logic: {
    q: "A/B/C 三服务热更，B 依赖 A，且 14:00~14:10 C 禁停。13:55 开始每台 6 分钟，最快几点完？",
    notes: [
      "Off 抢答错算成 14:13，漏掉 C 的禁停窗口约束！",
      "Low 找到合法序 14:16，但未交叉核对禁停口径边界。",
      "Medium 甜点档：耗 4.2K 思考词完成试排与剪枝回溯，性价比最高！",
      "High 穷举全部拓扑排列与回滚缓冲，准确率达 98%。",
      "Max / xHigh 耗近 3 万思考词等 19 秒，按 Astra $40/M 输出算单次要花 $1.15，边际收益递减。"
    ]
  },
  simple: {
    q: "把『昨天买的蓝牙耳机充不进电要求换新』归类为售后故障。",
    notes: [
      "Off 最佳！耗时 0.25s 准确率已达 99%，用 Flash 模型几乎不花钱。",
      "Low 准确率不变，但白白多花 10 倍隐藏思考输出费。",
      "Medium 过度思考预警：干等 2.6s，96% 的钱花在无效纠结上！",
      "High 严重浪费：思考词是正文的 170 倍，账单暴涨百倍！",
      "Max 灾难级配置：等 14.5 秒花几百倍冤枉钱只为拿四个字标签！"
    ]
  }
};

const LAB_NOISE = Array.from({ length: 32 * 18 }, () => ({
  r: Math.random() * 210 + 30, g: Math.random() * 200 + 30, b: Math.random() * 200 + 30
}));

function openLab(rawKey, initMod) {
  let type = rawKey;
  if (rawKey.includes(":")) {
    const parts = rawKey.split(":");
    type = parts[0]; initMod = parts[1];
  }
  state.labOpen = true;
  state.labType = type;
  if (initMod) state.labModMode = initMod;
  state.unlockedLabs.add(type);
  renderMeTab();

  const overlay = document.getElementById("labOverlay");
  overlay.classList.add("open");
  overlay.setAttribute("aria-hidden", "false");
  renderLabOverlayContent();
  updateSideStatus();
}

function closeLab() {
  state.labOpen = false;
  const overlay = document.getElementById("labOverlay");
  overlay.classList.remove("open");
  overlay.setAttribute("aria-hidden", "true");
  updateSideStatus();
}

document.getElementById("closeLabBtn").addEventListener("click", closeLab);

function renderLabOverlayContent() {
  if (state.labType === "model_detail") { renderModelDetailOverlay(); return; }
  const titleEl = document.getElementById("labOverlayTitle");
  const badgeEl = document.getElementById("labOverlayBadge");
  const bodyEl = document.getElementById("labOverlayBody");

  if (state.labType === "thinking") {
    titleEl.textContent = "关卡 01 · 思考等级动态推演舱";
    badgeEl.textContent = "REASONING";
    const taskObj = LAB_THINK_TASKS[state.labThinkTask];
    const meta = INLINE_EFFORT_META[state.labEffort];
    const effortApiNames = ["minimal / disabled", "low", "medium", "high", "xhigh"];
    bodyEl.innerHTML = `
      <div class="mode-pill-switch" style="display:grid;grid-template-columns:1fr 1fr;width:100%;">
        <button class="mps-btn ${state.labThinkTask === "logic" ? "active" : ""}" data-ltask="logic" type="button" style="padding:6px">高陷阱排期逻辑题</button>
        <button class="mps-btn ${state.labThinkTask === "simple" ? "active" : ""}" data-ltask="simple" type="button" style="padding:6px">简单客服分类 (烧钱反例)</button>
      </div>
      <div class="card" style="padding:9px 11px;font-size:11.3px;color:var(--ink-2)"><b style="color:var(--ink-1)">测试题：</b>${taskObj.q}</div>
      <div class="mini-dial" style="margin:0;">
        ${["Off", "Low", "Med", "High", "xHigh"].map((nm, idx) => `
          <button class="md-step ${state.labEffort === idx ? "active" : ""}" data-leffort="${idx}" type="button">${nm}</button>
        `).join("")}
      </div>
      <div class="full-canvas-box"><canvas id="labFullCanvas"></canvas></div>
      <div class="mini-metrics-row" style="margin-top:0;">
        <div class="mm-cell"><span>首字等待</span><strong>${meta.ttft}</strong></div>
        <div class="mm-cell"><span>思考占输出账单</span><strong style="color:var(--amber)">${meta.share}</strong></div>
        <div class="mm-cell"><span>准确率</span><strong style="color:${state.labThinkTask === "simple" ? "var(--emerald)" : meta.col}">${state.labThinkTask === "simple" ? "99%" : meta.acc}</strong></div>
      </div>
      <div class="detail-block" style="margin-top:0;border-color:var(--amber-border)"><h4>档位实测诊断</h4><p>${taskObj.notes[state.labEffort]}</p></div>
      <div class="code-diff-mini">
        <div class="cdm-head"><span>三大厂商思考参数写法实时联动</span><span style="color:var(--amber)">官方规范</span></div>
        <pre class="cdm-pre">// GPT-6.2 Astra (/v1/responses)\n"reasoning": { "effort": "${effortApiNames[state.labEffort]}" }\n// Claude Opus/Fable 5.x (/v1/messages)\n"thinking": { "type": "${state.labEffort === 0 ? "disabled" : "adaptive"}" }, "output_config": { "effort": "${["low","low","medium","high","max"][state.labEffort]}" }\n// Gemini 4 Neon (generateContent)\n"thinking_config": { "thinking_budget": ${[0, 1024, 4096, 12288, 28672][state.labEffort]} }</pre>
      </div>
    `;
    state.labTreeProgress = 0;
  } else if (state.labType === "modality") {
    titleEl.textContent = "关卡 02 · 四大模态生成引擎舱";
    badgeEl.textContent = "MODALITY";
    bodyEl.innerHTML = `
      <div class="mini-dial" style="grid-template-columns:repeat(4,1fr);margin:0;">
        <button class="md-step ${state.labModMode === "text" ? "active" : ""}" data-lmod="text" type="button">文本 LLM</button>
        <button class="md-step ${state.labModMode === "image" ? "active" : ""}" data-lmod="image" type="button">图像去噪</button>
        <button class="md-step ${state.labModMode === "video" ? "active" : ""}" data-lmod="video" type="button">3D 视频</button>
        <button class="md-step ${state.labModMode === "audio" ? "active" : ""}" data-lmod="audio" type="button">原生语音</button>
      </div>
      <div id="labModSubCtrl"></div>
      <div class="full-canvas-box"><canvas id="labFullCanvas"></canvas></div>
      <div class="detail-block" id="labModExplainBox" style="margin-top:0;"></div>
    `;
    renderLabModSubControls();
  } else if (state.labType === "protocol") {
    titleEl.textContent = "关卡 03 · 协议演进与报文流向舱";
    badgeEl.textContent = "PROTOCOL";
    const pd = PROTO_LAB_DUELS[state.labProtoDuel];
    const recipe = ARCH_RECIPES[state.labArchScene];
    bodyEl.innerHTML = `
      <div class="h-scroll-tags" style="padding-top:0;">
        <button class="mini-tag ${state.labProtoDuel === "mcp_a2a" ? "active" : ""}" data-lpduel="mcp_a2a" type="button">易混：MCP 对比 A2A</button>
        <button class="mini-tag ${state.labProtoDuel === "chat_resp" ? "active" : ""}" data-lpduel="chat_resp" type="button">Chat 对比 Responses</button>
        <button class="mini-tag ${state.labProtoDuel === "chat_msg" ? "active" : ""}" data-lpduel="chat_msg" type="button">Chat 对比 Messages</button>
        <button class="mini-tag ${state.labProtoDuel === "fc_mcp" ? "active" : ""}" data-lpduel="fc_mcp" type="button">传统工具 对比 MCP</button>
      </div>
      <div class="full-canvas-box" style="height:172px;"><canvas id="labFullCanvas"></canvas></div>
      <div class="code-diff-mini"><div class="cdm-head"><span>${pd.aTitle}</span><span>对照 A</span></div><pre class="cdm-pre">${pd.aCode}</pre></div>
      <div class="code-diff-mini" style="border-color:var(--emerald-border)"><div class="cdm-head"><span style="color:var(--emerald)">${pd.bTitle}</span><span style="color:var(--emerald)">对照 B</span></div><pre class="cdm-pre">${pd.bCode}</pre></div>
      <div class="detail-block" style="margin-top:0;"><h4>一句话记住区别</h4><p>${pd.rule}</p></div>
      <div class="card" style="padding:10px 11px;">
        <strong style="font-size:12.2px;display:block;margin-bottom:5px;">实战产品协议栈拼装器</strong>
        <div class="h-scroll-tags" style="padding-top:0;margin-bottom:6px;">
          <button class="mini-tag ${state.labArchScene === "ide" ? "active" : ""}" data-larch="ide" type="button">本地代码助手</button>
          <button class="mini-tag ${state.labArchScene === "enterprise" ? "active" : ""}" data-larch="enterprise" type="button">跨部门企业审批</button>
          <button class="mini-tag ${state.labArchScene === "companion" ? "active" : ""}" data-larch="companion" type="button">实时语音陪伴</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:5px;">
          ${recipe.map(r => `<div class="rc-step"><span>${r.step}</span><div>${r.val}</div></div>`).join("")}
        </div>
      </div>
    `;
  } else if (state.labType === "moe") {
    titleEl.textContent = "关卡 04 · MoE 稀疏路由与缓存舱";
    badgeEl.textContent = "INFRA";
    bodyEl.innerHTML = `
      <div style="display:flex;gap:6px;flex-wrap:wrap;">
        <button class="mini-tag ${state.labMoeTask === "code" ? "active" : ""}" data-moetask="code" type="button">提问：写并发锁代码</button>
        <button class="mini-tag ${state.labMoeTask === "math" ? "active" : ""}" data-moetask="math" type="button">提问：解偏微分方程</button>
        <button class="mini-tag ${state.labMoeTask === "poem" ? "active" : ""}" data-moetask="poem" type="button">提问：写宋词意境</button>
      </div>
      <div class="full-canvas-box"><canvas id="labFullCanvas"></canvas></div>
      <div class="demystify-bar" style="margin-top:0;">
        <span style="font-size:11.3px;font-weight:700;">KV 前缀缓存状态：</span>
        <button class="search-btn" id="toggleKvBtn" type="button">${state.labKvCached ? "✓ 命中缓存 (省95%输入费)" : "未开启 (每次重算全文)"}</button>
      </div>
      <div class="detail-block" style="margin-top:0;">
        <h4>为什么 Qwen4 35B-A3B 输入只要 $0.024/M？</h4>
        <p>无论总参数是 35B 还是 MiniMax M4 的 2.74T，门控 Router 每次只精准唤醒 <b>2 个对口专家</b> 参与计算，其余专家零算力损耗；叠加 KV 缓存跳过重复预填充，让推理单价直降 90% 以上。</p>
      </div>
    `;
  }
}

function renderLabModSubControls() {
  const subEl = document.getElementById("labModSubCtrl");
  const expEl = document.getElementById("labModExplainBox");
  if (!subEl || !expEl) return;
  if (state.labModMode === "text") {
    subEl.innerHTML = `<div class="mode-pill-switch" style="display:grid;grid-template-columns:1fr 1fr;width:100%;"><button class="mps-btn ${!state.labTempHigh ? "active" : ""}" data-ltemp="0" type="button" style="padding:6px">Temperature 0.1 (稳妥最高词)</button><button class="mps-btn ${state.labTempHigh ? "active" : ""}" data-ltemp="1" type="button" style="padding:6px">Temperature 0.9 (创意次高词)</button></div>`;
    expEl.innerHTML = `<h4>1D 自回归逐词接龙</h4><p>文本模型每次根据上文注意力权重算出候选词概率条，串行吐出下一个 Token。每吐一词都要搬运一遍模型权重，因此输出比输入贵 3~5 倍。</p>`;
  } else if (state.labModMode === "image") {
    subEl.innerHTML = `<div class="card" style="padding:7px 10px;display:flex;align-items:center;gap:8px;font-size:11.3px;"><span>去噪步数：</span><input id="labImgSlider" type="range" min="0" max="28" value="${Math.round(state.labImgStep)}" style="flex:1" /><b class="tabular" id="labImgStepTxt" style="color:var(--emerald)">Step ${Math.round(state.labImgStep)}/28</b></div>`;
    const sl = document.getElementById("labImgSlider");
    if (sl) sl.addEventListener("input", e => { state.labImgAuto = false; state.labImgStep = Number(e.target.value); document.getElementById("labImgStepTxt").textContent = `Step ${state.labImgStep}/28`; });
    expEl.innerHTML = `<h4>2D 潜空间全局流匹配去噪 (如 Nano Banana 3 / Flux)</h4><p>整张画布所有空间块从 Step 0 高斯噪点同步并行清晰化，新一代模型更支持在去噪前先用深度思考排好文字与遮挡关系。</p>`;
  } else if (state.labModMode === "video") {
    subEl.innerHTML = `<div class="mode-pill-switch" style="display:grid;grid-template-columns:1fr 1fr;width:100%;"><button class="mps-btn ${state.labVid3D ? "active" : ""}" data-lvid="1" type="button" style="padding:6px">3D 时空块联合去噪 (守恒)</button><button class="mps-btn ${!state.labVid3D ? "active" : ""}" data-lvid="0" type="button" style="padding:6px">反例：逐帧独立画 (闪烁穿帮)</button></div>`;
    expEl.innerHTML = `<h4>3D 时空扩散 + 原生音轨同生 (如 Veo 3.1 / Sora 2)</h4><p>把连续时间切片 T0~T4 打包联合去噪，锁住小球重力抛物线与落地声场，算力是单图的百倍级，按每秒 $0.15~$0.40+ 计费。</p>`;
  } else {
    subEl.innerHTML = `<div class="mode-pill-switch" style="display:grid;grid-template-columns:1fr 1fr;width:100%;"><button class="mps-btn ${state.labAudioNative ? "active" : ""}" data-laud="1" type="button" style="padding:6px">原生 Omni 语音流 (300ms)</button><button class="mps-btn ${!state.labAudioNative ? "active" : ""}" data-laud="0" type="button" style="padding:6px">传统 ASR->LLM->TTS 级联 (3.2s)</button></div>`;
    expEl.innerHTML = `<h4>原生端到端语音 对比 传统三段级联</h4><p>传统级联先把语音转纯文字（丢掉笑声与叹气语调），耗时超 3 秒；原生 Omni 模型直接声波进声波出，300ms 随时打断。</p>`;
  }
}

function drawLabFullCanvas() {
  if (!state.labOpen || state.labType === "model_detail") return;
  const canvas = document.getElementById("labFullCanvas");
  if (!canvas) return;
  const W = 350, H = state.labType === "protocol" ? 172 : 208;

  if (state.labType === "thinking") {
    if (state.labTreeProgress < 1) state.labTreeProgress = Math.min(1, state.labTreeProgress + 0.02);
    renderTreeOnCanvas(canvas, W, H, state.labEffort, state.labTreeProgress, state.labThinkTask === "logic" && state.labEffort <= 1);
    return;
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== W * dpr || canvas.height !== H * dpr) { canvas.width = W * dpr; canvas.height = H * dpr; }
  const ctx = canvas.getContext("2d");
  ctx.save(); ctx.scale(dpr, dpr); ctx.clearRect(0, 0, W, H);

  if (state.labType === "protocol") {
    const pt = (state.animTick * 0.018) % 1;
    const isMcpA2a = state.labProtoDuel === "mcp_a2a";
    ctx.fillStyle = "#788496"; ctx.font = "700 10px -apple-system, PingFang SC, sans-serif";
    ctx.fillText(isMcpA2a ? "MCP 纵向调工具：主智能体 -> 确定性 SQL/文件服务" : "旧模式：重传全量历史数组 或 N×M 私有硬编码胶水", 14, 19);
    ctx.fillStyle = "#FFFFFF"; ctx.strokeStyle = "#0B7294"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(14, 28, 82, 36, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#111822"; ctx.fillText(isMcpA2a ? "主 Agent" : "App 客户端", 26, 50);
    ctx.fillStyle = "#FFFFFF"; ctx.strokeStyle = "rgba(15,23,36,0.22)";
    ctx.beginPath(); ctx.roundRect(242, 28, 94, 36, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#475467"; ctx.fillText(isMcpA2a ? "MCP SQL工具" : "无状态推理端", 252, 50);
    ctx.strokeStyle = "rgba(11,114,148,0.4)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(96, 46); ctx.lineTo(242, 46); ctx.stroke();
    const px1 = 96 + 146 * pt;
    ctx.fillStyle = isMcpA2a ? "#0B7294" : "#C93B2B";
    ctx.beginPath(); ctx.roundRect(px1 - 14, 39, isMcpA2a ? 24 : 38, 14, 4); ctx.fill();
    ctx.fillStyle = "#FFFFFF"; ctx.font = "600 8.5px ui-monospace, monospace";
    ctx.fillText(isMcpA2a ? "SQL" : "全量历史", px1 - 11, 49);

    ctx.fillStyle = "#0E7A5A"; ctx.font = "700 10px -apple-system, PingFang SC, sans-serif";
    ctx.fillText(isMcpA2a ? "A2A 横向找同伴：主智能体 -> 远端独立智能体 (自带私有记忆)" : "新标准：服务端状态锚点 / 95%缓读 / 统一 MCP 即插即用", 14, 98);
    ctx.fillStyle = "#EAF7F2"; ctx.strokeStyle = "#0E7A5A"; ctx.lineWidth = 1.7;
    ctx.beginPath(); ctx.roundRect(14, 108, 82, 44, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#111822"; ctx.fillText(isMcpA2a ? "客服 Agent" : "现代宿主", 24, 134);
    ctx.fillStyle = "#FEF2EA"; ctx.strokeStyle = "#C85A1B";
    ctx.beginPath(); ctx.roundRect(232, 108, 104, 44, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#111822"; ctx.fillText(isMcpA2a ? "财务独立 Agent" : "托管引擎/MCP", 240, 128);
    ctx.fillStyle = "#C85A1B"; ctx.font = "9px -apple-system, PingFang SC, sans-serif";
    ctx.fillText(isMcpA2a ? "内部思考+私有库" : "状态续接·省95%", 240, 143);
    ctx.strokeStyle = "rgba(14,122,90,0.5)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(96, 130); ctx.lineTo(232, 130); ctx.stroke();
    const px2 = 96 + 136 * pt;
    ctx.fillStyle = "#0E7A5A";
    ctx.beginPath(); ctx.roundRect(px2 - 14, 123, 30, 14, 4); ctx.fill();
    ctx.fillStyle = "#FFFFFF"; ctx.font = "600 8.5px ui-monospace, monospace";
    ctx.fillText(isMcpA2a ? "Task" : "增量ID", px2 - 11, 133);
  } else if (state.labType === "modality") {
    if (state.labModMode === "text") {
      const toks = ["量子", "隧穿", "允许", "微观", "粒子"];
      const cands = state.labTempHigh ? [["幽灵般穿墙", 0.36], ["跨越势垒", 0.42], ["跃迁逃逸", 0.22]] : [["穿越势垒", 0.82], ["发生反射", 0.12], ["能量衰减", 0.06]];
      const step = Math.floor((state.animTick / 55) % (toks.length + 1));
      ctx.fillStyle = "#788496"; ctx.font = "600 10.5px -apple-system, PingFang SC, sans-serif";
      ctx.fillText("1D Token 序列自注意力汇聚 -> 逐词采样输出", 14, 21);
      toks.slice(0, Math.max(2, step)).forEach((t, i) => {
        const x = 14 + i * 62, y = 36;
        ctx.fillStyle = "#FEF2EA"; ctx.strokeStyle = "rgba(200,90,27,0.48)";
        ctx.beginPath(); ctx.roundRect(x, y, 56, 29, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#111822"; ctx.font = "600 11.2px -apple-system, PingFang SC, sans-serif";
        ctx.fillText(t, x + 8, y + 18);
        ctx.strokeStyle = "rgba(200,90,27,0.32)";
        ctx.beginPath(); ctx.moveTo(x + 28, y + 29); ctx.quadraticCurveTo(175, 106, 175, 118); ctx.stroke();
      });
      cands.forEach(([w, p], idx) => {
        const y = 124 + idx * 26;
        ctx.fillStyle = idx === 0 ? "#111822" : "#667085"; ctx.font = "600 11px -apple-system, PingFang SC, sans-serif";
        ctx.fillText(w, 16, y + 11);
        ctx.fillStyle = "#E3E8F0"; ctx.beginPath(); ctx.roundRect(102, y, 190, 12, 5); ctx.fill();
        ctx.fillStyle = idx === 0 ? "#C85A1B" : "#0B7294"; ctx.beginPath(); ctx.roundRect(102, y, 190 * p, 12, 5); ctx.fill();
        ctx.fillStyle = "#475467"; ctx.font = "600 10.2px ui-monospace, monospace";
        ctx.fillText(Math.round(p * 100) + "%", 302, y + 10);
      });
    } else if (state.labModMode === "image") {
      if (state.labImgAuto) {
        state.labImgStep = (state.labImgStep + 0.15) % 30;
        const sl = document.getElementById("labImgSlider"), tx = document.getElementById("labImgStepTxt");
        const cl = Math.min(28, Math.floor(state.labImgStep));
        if (sl) sl.value = cl; if (tx) tx.textContent = `Step ${cl}/28`;
      }
      const p = Math.min(1, state.labImgStep / 28), sp = p * p * (3 - 2 * p);
      const cols = 32, rows = 18, cw = (W - 28) / cols, ch = (H - 30) / rows;
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const nx = x / cols, ny = y / rows;
          let tr = 232, tg = 240, tb = 248;
          if (Math.hypot((nx - 0.5) * 1.6, ny - 0.36) < 0.23) { tr = 228; tg = 136; tb = 48; }
          const peak = 0.72 - Math.max(0, 0.36 - Math.abs(nx - 0.5) * 0.9);
          if (ny > peak && ny < 0.75) { tr = nx < 0.5 ? 24 : 14; tg = nx < 0.5 ? 148 : 98; tb = 112; }
          if (ny >= 0.75) { tr = 180; tg = 214; tb = 232; }
          const sd = LAB_NOISE[y * cols + x];
          ctx.fillStyle = `rgb(${Math.round(sd.r * (1 - sp) + tr * sp)},${Math.round(sd.g * (1 - sp) + tg * sp)},${Math.round(sd.b * (1 - sp) + tb * sp)})`;
          ctx.fillRect(14 + x * cw, 15 + y * ch, Math.ceil(cw), Math.ceil(ch));
        }
      }
    } else if (state.labModMode === "video") {
      const t = (state.animTick * 0.018) % 1, pts = [];
      for (let i = 0; i < 5; i++) {
        const fx = 14 + i * 44, fy = 20 + i * 11, fw = 92, fh = 110, ft = i / 4;
        ctx.fillStyle = "rgba(255,255,255,0.94)";
        ctx.strokeStyle = state.labVid3D ? "rgba(11,114,148,0.45)" : "rgba(201,59,43,0.45)";
        ctx.beginPath(); ctx.roundRect(fx, fy, fw, fh, 7); ctx.fill(); ctx.stroke();
        let bx = fx + 16 + ft * 60, by = fy + 86 - 4 * ft * (1 - ft) * 52, br = 7;
        if (!state.labVid3D) { bx += Math.sin(i * 4) * 11; by += Math.cos(i * 5) * 16; br = 4 + (i % 3) * 4; }
        pts.push({ x: bx, y: by });
        ctx.fillStyle = state.labVid3D ? "#C85A1B" : "#C93B2B";
        ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
      }
      if (state.labVid3D) {
        ctx.strokeStyle = "#0E7A5A"; ctx.setLineDash([3, 3]); ctx.lineWidth = 1.8;
        ctx.beginPath(); pts.forEach((p, idx) => idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)); ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.fillStyle = "#FFFFFF"; ctx.strokeStyle = "rgba(15,23,36,0.16)";
      ctx.beginPath(); ctx.roundRect(236, 20, 100, 164, 9); ctx.fill(); ctx.stroke();
      const bY = 132 - Math.abs(Math.sin(t * Math.PI * 2)) * 68;
      ctx.fillStyle = state.labVid3D ? "#0E7A5A" : "#C93B2B";
      ctx.beginPath(); ctx.arc(286, state.labVid3D ? bY : 90 + ((state.animTick % 9) - 4) * 9, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#475467"; ctx.font = "600 9.5px ui-monospace, monospace";
      ctx.fillText(state.labVid3D ? "音画同步守恒" : "闪烁无声穿帮", 252, 172);
    } else {
      ctx.fillStyle = "#475467"; ctx.font = "700 10.6px -apple-system, PingFang SC, sans-serif";
      if (state.labAudioNative) {
        ctx.fillText("原生端到端 Omni 声学流 (首声 ~300ms · 保留情绪语调)", 14, 22);
        for (let i = 0; i < 36; i++) {
          const x = 18 + i * 9, amp = 12 + Math.sin(state.animTick * 0.14 + i * 0.45) * 23;
          ctx.fillStyle = i < 15 ? "#0B7294" : i > 20 ? "#0E7A5A" : "#C85A1B";
          ctx.fillRect(x, 106 - amp / 2, 5, Math.max(4, amp));
        }
        ctx.fillStyle = "#FFFFFF"; ctx.strokeStyle = "#C85A1B"; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.roundRect(134, 70, 84, 72, 14); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#111822"; ctx.fillText("Omni 核心", 148, 104);
        ctx.fillStyle = "#C85A1B"; ctx.font = "10px -apple-system, PingFang SC, sans-serif";
        ctx.fillText("听懂笑声叹气", 145, 122);
      } else {
        ctx.fillText("传统三段式串行级联 (总延迟 ~3,200ms · 语气韵律全丢)", 14, 22);
        [{ x: 16, l: "1. ASR 转字", sub: "+900ms 丢语气" }, { x: 130, l: "2. 纯文本 LLM", sub: "+1400ms 思考" }, { x: 244, l: "3. TTS 朗读", sub: "+900ms 机械音" }].forEach((b, idx) => {
          const act = Math.floor((state.animTick / 45) % 3) === idx;
          ctx.fillStyle = act ? "#FDEEEC" : "#FFFFFF"; ctx.strokeStyle = act ? "#C93B2B" : "rgba(15,23,36,0.16)";
          ctx.beginPath(); ctx.roundRect(b.x, 70, 92, 72, 10); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#111822"; ctx.font = "700 11px -apple-system, PingFang SC, sans-serif"; ctx.fillText(b.l, b.x + 10, 102);
          ctx.fillStyle = "#475467"; ctx.font = "9.5px -apple-system, PingFang SC, sans-serif"; ctx.fillText(b.sub, b.x + 10, 122);
        });
      }
    }
  } else if (state.labType === "moe") {
    const activePair = state.labMoeTask === "code" ? [1, 6] : state.labMoeTask === "math" ? [3, 9] : [4, 10];
    const expNames = ["语法", "并发代码", "SQL库", "微积分", "古典诗词", "多语翻译", "系统架构", "医疗常识", "法律条款", "矩阵代数", "修辞润色", "常识闲聊"];
    ctx.fillStyle = "#E3E8F0"; ctx.beginPath(); ctx.roundRect(14, 10, W - 28, 30, 8); ctx.fill();
    ctx.fillStyle = state.labKvCached ? "#0E7A5A" : "#C93B2B";
    const kvW = state.labKvCached ? (W - 36) * 0.88 : ((state.animTick * 2) % (W - 36));
    ctx.beginPath(); ctx.roundRect(18, 14, kvW, 22, 6); ctx.fill();
    ctx.fillStyle = "#FFFFFF"; ctx.font = "700 10px -apple-system, PingFang SC, sans-serif";
    ctx.fillText(state.labKvCached ? "⚡ KV 缓存直接命中 88% 历史前缀 · 缓读仅收 5%" : "无缓存：正在缓慢重算 10 万字历史上下文...", 25, 29);

    const rx = 46, ry = 124;
    ctx.fillStyle = "#FFFFFF"; ctx.strokeStyle = "#C85A1B"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(rx, ry, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#111822"; ctx.font = "700 10.5px -apple-system, PingFang SC, sans-serif"; ctx.fillText("Router", rx - 17, ry + 4);

    for (let i = 0; i < 12; i++) {
      const col = i % 3, row = Math.floor(i / 3), ex = 114 + col * 76, ey = 52 + row * 37, isHot = activePair.includes(i);
      if (isHot) {
        ctx.strokeStyle = "rgba(14, 122, 90, 0.72)"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(rx + 22, ry); ctx.lineTo(ex, ey + 14); ctx.stroke();
        const pt = (state.animTick * 0.04) % 1;
        ctx.fillStyle = "#0E7A5A"; ctx.beginPath(); ctx.arc(rx + 22 + (ex - rx - 22) * pt, ry + (ey + 14 - ry) * pt, 3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = isHot ? "#EAF7F2" : "#FFFFFF"; ctx.strokeStyle = isHot ? "#0E7A5A" : "rgba(15, 23, 36, 0.12)";
      ctx.lineWidth = isHot ? 1.8 : 1; ctx.beginPath(); ctx.roundRect(ex, ey, 68, 28, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = isHot ? "#0E7A5A" : "#8A94A6"; ctx.font = `${isHot ? "700" : "500"} 10.2px -apple-system, PingFang SC, sans-serif`;
      ctx.fillText(expNames[i], ex + 10, ey + 18);
    }
  }
  ctx.restore();
}
