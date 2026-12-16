"use strict";
/* 模块 08：微信小程序专属交互（右上角胶囊菜单 · 太阳码早报长图 · 按事找AI罗盘 · 烂提问改装台 · 黑话3秒动画词典） */

state.jargonTerm = "halluc";
state.badPromptScene = "summary";
state.pmFlags = { role: true, fmt: true, ban: false };
state.compassTask = "meeting";
state.wxPushEnabled = false;

/* 1. 绘制高仿真矢量微信小程序太阳码（菊花码）SVG */
function buildMiniProgramSunCodeSvg(size) {
  const s = size || 66;
  const spokes = [];
  for (let i = 0; i < 24; i++) {
    const ang = (i * 15 * Math.PI) / 180;
    const r1 = 17 + (i % 3) * 2;
    const r2 = 24 + ((i * 7) % 5) * 1.6;
    const x1 = (36 + Math.cos(ang) * r1).toFixed(1);
    const y1 = (36 + Math.sin(ang) * r1).toFixed(1);
    const x2 = (36 + Math.cos(ang) * r2).toFixed(1);
    const y2 = (36 + Math.sin(ang) * r2).toFixed(1);
    const col = i % 3 === 0 ? "#0E7A5A" : "#1E293B";
    spokes.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="2.1" stroke-linecap="round"/>`);
  }
  return `
    <svg width="${s}" height="${s}" viewBox="0 0 72 72" aria-label="小程序扫码标识">
      <circle cx="36" cy="36" r="34" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5"/>
      ${spokes.join("")}
      <circle cx="52" cy="20" r="2.6" fill="#0E7A5A"/>
      <circle cx="20" cy="52" r="2.6" fill="#C85A1B"/>
      <circle cx="20" cy="20" r="2.6" fill="#0B7294"/>
      <circle cx="36" cy="36" r="12.5" fill="#C85A1B"/>
      <rect x="29.5" y="29.5" width="5.2" height="5.2" rx="1.1" fill="#FFFFFF"/>
      <rect x="37.3" y="29.5" width="5.2" height="5.2" rx="1.1" fill="#FFFFFF"/>
      <rect x="29.5" y="37.3" width="5.2" height="5.2" rx="1.1" fill="#FFFFFF"/>
      <rect x="37.3" y="37.3" width="5.2" height="5.2" rx="2.6" fill="#FFFFFF"/>
    </svg>`;
}

/* 2. 一键生成《今日 AI 60 秒早报》微信群 / 朋友圈分享海报（支持下载高清 PNG） */
function openMorningPosterSheet() {
  const todayStr = new Date().toISOString().slice(0, 10);
  const topLines = [
    ...(LIVE_DIGEST_DATA.cn_hot || []).slice(0, 2),
    ...(LIVE_DIGEST_DATA.global_hot || []).slice(0, 1),
    ...(LIVE_DIGEST_DATA.open_hot || []).slice(0, 1)
  ].slice(0, 4);

  openSheet(`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
      <span class="badge badge-emerald">微信群 / 朋友圈裂变早报卡</span>
      <span style="font-size:10.5px;color:var(--ink-3)">长按或保存即可发群</span>
    </div>

    <div class="wx-poster-card" id="wxMorningPosterPreview">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <div>
          <span class="badge badge-amber">小方格 AI · 每日 60 秒前沿早报</span>
          <h3 style="font-size:16px;font-weight:800;margin-top:5px;color:var(--ink-1);">今日全球 AI 热点与新模型速递</h3>
        </div>
        <div class="tabular" style="text-align:right;font-size:11px;font-weight:750;color:var(--amber);">
          <div>${todayStr}</div>
          <div style="font-size:9.5px;color:var(--ink-3);">实时聚合 ${ACTIVE_CATALOG.length} 款模型</div>
        </div>
      </div>

      <div style="display:flex;flex-direction:column;gap:6.5px;margin-top:10px;">
        ${topLines.map((line, idx) => `
          <div style="padding:7.5px 9.5px;background:rgba(255,255,255,0.92);border:1px solid var(--line);border-radius:9px;font-size:11.3px;line-height:1.45;color:var(--ink-1);display:flex;gap:7px;">
            <strong style="color:var(--amber);font-family:var(--font-mono);">0${idx + 1}</strong>
            <span>${esc(line)}</span>
          </div>
        `).join("")}
      </div>

      <div class="wx-poster-footer">
        <div>
          <strong style="font-size:11.8px;color:var(--ink-1);display:block;">微信扫码打开「小方格 AI」小程序</strong>
          <span style="font-size:10.2px;color:var(--ink-3);">动画图解 AI 概念 · 对话生成二级域名应用</span>
        </div>
        ${buildMiniProgramSunCodeSvg(62)}
      </div>
    </div>

    <div style="display:grid;grid-template-columns:1.15fr 0.85fr;gap:8px;margin-top:10px;">
      <button class="btn-block" id="downloadPosterPngBtn" type="button" style="margin-top:0;background:var(--emerald);">⬇ 保存高清早报图 (PNG)</button>
      <button class="btn-block" id="copyMorningWechatTxtBtn" type="button" style="margin-top:0;background:var(--amber);">📋 复制群早报文案</button>
    </div>
  `);
}

function exportMorningPosterPng() {
  const todayStr = new Date().toISOString().slice(0, 10);
  const topLines = [
    ...(LIVE_DIGEST_DATA.cn_hot || []).slice(0, 2),
    ...(LIVE_DIGEST_DATA.global_hot || []).slice(0, 1),
    ...(LIVE_DIGEST_DATA.open_hot || []).slice(0, 1)
  ].slice(0, 4);

  const canvas = document.createElement("canvas");
  const W = 720, H = 960;
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, "#FFF7F0");
  grad.addColorStop(0.5, "#FFFFFF");
  grad.addColorStop(1, "#EEF9F4");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = "#C85A1B";
  ctx.beginPath(); ctx.roundRect(44, 44, 224, 34, 17); ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 17px -apple-system, PingFang SC, sans-serif";
  ctx.fillText("小方格 AI · 60秒前沿早报", 62, 67);

  ctx.fillStyle = "#111822";
  ctx.font = "bold 32px -apple-system, PingFang SC, sans-serif";
  ctx.fillText("今日全球 AI 热点与新模型速递", 44, 126);
  ctx.fillStyle = "#667085";
  ctx.font = "600 18px ui-monospace, monospace";
  ctx.fillText(`${todayStr} · 实时收录 ${ACTIVE_CATALOG.length} 款大模型`, 44, 160);

  let curY = 200;
  topLines.forEach((line, idx) => {
    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = "#E2E8F0";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(44, curY, W - 88, 126, 18); ctx.fill(); ctx.stroke();

    ctx.fillStyle = "#C85A1B";
    ctx.font = "bold 22px ui-monospace, monospace";
    ctx.fillText(`0${idx + 1}`, 66, curY + 44);

    ctx.fillStyle = "#1E293B";
    ctx.font = "600 20px -apple-system, PingFang SC, sans-serif";
    const clean = String(line || "");
    const row1 = clean.slice(0, 26);
    const row2 = clean.slice(26, 52) + (clean.length > 52 ? "..." : "");
    ctx.fillText(row1, 108, curY + 44);
    if (row2) ctx.fillText(row2, 108, curY + 80);
    curY += 144;
  });

  ctx.fillStyle = "#0E7A5A";
  ctx.font = "bold 22px -apple-system, PingFang SC, sans-serif";
  ctx.fillText("微信打开「小方格 AI」小程序", 44, 846);
  ctx.fillStyle = "#475467";
  ctx.font = "500 18px -apple-system, PingFang SC, sans-serif";
  ctx.fillText("全动画图解 AI · 对话生成二级域名项目 · 实时模型比价", 44, 882);

  ctx.fillStyle = "#C85A1B";
  ctx.beginPath(); ctx.arc(616, 856, 46, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 16px -apple-system, PingFang SC, sans-serif";
  ctx.fillText("扫码试玩", 584, 862);

  const a = document.createElement("a");
  a.href = canvas.toDataURL("image/png");
  a.download = `fungrid-ai-morning-${todayStr}.png`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => document.body.removeChild(a), 150);
  showToast("已保存高清早报海报 PNG，可直接发微信群！");
}

/* 3. 实验室作品一键生成「微信小程序群聊分享小卡片」预览 */
function openWechatWorkShareSheet(workObj) {
  const w = workObj || currentGeneratedSvgObj || { title: "火箭蓄力升空", dur: "2.0", svg: "" };
  const svgHtml = w.svgMarkup || w.svg || "";
  openSheet(`
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <span class="badge badge-amber">微信小程序好友转发卡片预览</span>
      <span style="font-size:10.5px;color:var(--ink-3)">熟人社交裂变样式</span>
    </div>

    <div style="background:#EDEDED;border-radius:14px;padding:12px;margin-top:8px;">
      <div class="wx-chat-bubble">
        <div style="display:flex;align-items:center;gap:5px;font-size:10.5px;color:#64748B;margin-bottom:5px;">
          <span style="width:14px;height:14px;border-radius:4px;background:var(--amber);color:#FFF;display:inline-grid;place-items:center;font-size:9px;font-weight:800;">方</span>
          <span>小方格 AI</span>
        </div>
        <strong style="font-size:12.6px;line-height:1.38;color:#111822;display:block;margin-bottom:7px;">
          我刚用 AI 调教出一个 ${esc(String(w.dur || state.s2Dur))}s「${esc(w.title)}」动态作品，点开免安装改参数试试！
        </strong>
        <div style="border-radius:8px;overflow:hidden;border:1px solid #E2E8F0;background:#F8FAFC;">${svgHtml}</div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;padding-top:5px;border-top:1px solid #F1F5F9;font-size:10px;color:#94A3B8;">
          <span>小程序 · 免下载点开即玩</span>
          <span style="color:var(--emerald);font-weight:700;">去同款改参 →</span>
        </div>
      </div>
    </div>

    <button class="btn-block" id="copyWxShareInviteBtn" data-share-title="${esc(w.title)}" type="button" style="background:var(--emerald);">📤 复制微信群分享口令与链接</button>
  `);
}

/* 4. 微信右上角官方胶囊 `⋯` 原生风格转发菜单 */
function openWechatCapsuleActionSheet() {
  openSheet(`
    <div style="text-align:center;font-size:11.5px;color:var(--ink-3);margin-bottom:8px;">「小方格 AI」微信小程序菜单</div>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:10px;">
      <button class="wx-kk-item" id="wxMenuShareFriend" type="button">
        <div class="wx-kk-icon" style="background:var(--emerald-soft);color:var(--emerald)">💬</div>
        <span>转发给朋友</span>
      </button>
      <button class="wx-kk-item" id="wxMenuPoster" type="button">
        <div class="wx-kk-icon" style="background:var(--amber-soft);color:var(--amber)">🖼️</div>
        <span>生成早报图</span>
      </button>
      <button class="wx-kk-item" id="wxMenuCompass" type="button">
        <div class="wx-kk-icon" style="background:var(--cyan-soft);color:var(--cyan)">🧭</div>
        <span>按事找AI</span>
      </button>
      <button class="wx-kk-item" id="wxMenuFavMiniApp" type="button">
        <div class="wx-kk-icon" style="background:var(--coral-soft);color:var(--coral)">⭐</div>
        <span>添加小程序</span>
      </button>
    </div>
    <div class="detail-block" style="margin-top:0;">
      <h4 style="color:var(--emerald)">小程序过审与架构状态：已就绪</h4>
      <p style="font-size:11px;">1. 顶部已标准预留右上角 87px 微信官方胶囊安全区；<br/>2. 外部新闻已启用合规剪贴板复制链接机制；<br/>3. 互动 SVG 实验室与比价选型属效率科普工具形态，无需卡开放式对话算法备案即可快速冷启动上线。</p>
    </div>
    <button class="btn-block" type="button" data-close-sheet="1" style="background:var(--bg-elevated);color:var(--ink-1);border:1px solid var(--line-mid);">取消</button>
  `);
}

/* 5. 「生活与职场场景选 AI 救急罗盘」（不说模型名，直接按麻烦事给国内免费方案） */
const SCENE_COMPASS_DATA = {
  meeting: {
    label: "🎙️ 录音转纪要",
    tool: "通义千问 App (音视频速读) 或 飞书妙记 / 豆包",
    why: "国内完全免费直连，1 小时会议录音 30 秒自动区分说话人并提炼待办事项。",
    svgSteps: ["拖入1h录音", "自动分角色转字", "提炼3条行动项"],
    prompt: "请帮我把这段会议转写稿整理成一页极简纪要：1. 今天拍板定下来的 3 个结论；2. 每个人的待办任务与截止时间表格；3. 还没达成一致的卡点。严禁写客套空话。"
  },
  contract: {
    label: "📄 合同PDF挑坑",
    tool: "Kimi 智能助手 或 DeepSeek 网页/App (开启深度思考)",
    why: "支持直接上传几十页 PDF 合同，开启深度思考后能精准揪出违约金不对等与隐藏自动续费陷阱。",
    svgSteps: ["上传长PDF合同", "开深度思考审条款", "标出不对等红线"],
    prompt: "我是合同乙方，请开启深度思考逐条审查这份合同：重点标出对我方不利的付款节点、违约赔偿不对等、知识产权归属或模糊兜底条款，并给出修改措辞建议。"
  },
  resume: {
    label: "💼 改简历模拟面试",
    tool: "DeepSeek (深度思考) 或 Claude / 通义千问",
    why: "能直接把流水账简历改成带量化成果的高管级表达，还能扮演严厉面试官追问你。",
    svgSteps: ["贴入岗位JD与简历", "量化改写项目亮点", "模拟面试官追问"],
    prompt: "这是我申请的岗位要求和我的现有简历。请先用 STAR 法则把我的项目经历改写成有数据结果的硬核表达；然后扮演挑剔的业务总监，针对我简历最薄弱处连问我 3 个问题。"
  },
  tutor: {
    label: "📸 拍错题讲思路",
    tool: "豆包爱学 / 通义千问拍照讲题 / Gemini",
    why: "拍照识别手写算式与几何图极准，关键是不直接给答案抄，能像家教一样一步步启发提问。",
    svgSteps: ["手机拍下错题照片", "不直接给最终答案", "分3步启发孩子自己想"],
    prompt: "这是一道孩子的错题。请千万不要直接给出最终答案！请像耐心的老师一样，先指出他卡在了哪一步概念，再用生活例子给他一个提示，引导他自己算出下一步。"
  },
  xiaohongshu: {
    label: "📕 小红书图文封面",
    tool: "文案用 Claude / DeepSeek · 带字配图用豆包生图 / Nano Banana 3",
    why: "新一代思考型生图已经能直接在封面上排准中文大字海报，配合去爹味提示词 3 分钟出一篇。",
    svgSteps: ["定痛点反差标题", "去AI腔写口语正文", "直出带字封面海报"],
    prompt: "我要发一篇关于『打工人高效桌面改造』的小红书笔记。请帮我起 5 个有真实痛点反差感的标题（严禁震惊体和破折号），并用像朋友聊天一样的口语写 200 字正文。"
  },
  excel: {
    label: "📊 乱文字变表格",
    tool: "通义千问 / Kimi / DeepSeek (关闭深度思考秒出)",
    why: "把微信群里几十条乱七八糟的报名接龙或报销明细直接粘进去，1 秒排成可直接粘贴进 Excel 的规整表格。",
    svgSteps: ["粘贴群聊杂乱接龙", "自动提取姓名金额", "一键复制进Excel"],
    prompt: "下面是一堆杂乱的微信群接龙文字，请帮我提取出【姓名、项目、金额、备注】四列，直接输出为标准表格，漏填的项标为待确认，不要改变原始数字。"
  }
};

function openSceneCompassSheet() {
  const renderInner = () => {
    const cur = SCENE_COMPASS_DATA[state.compassTask];
    openSheet(`
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span class="badge badge-emerald">小程序高频刚需 · 按事找 AI 罗盘</span>
        <span style="font-size:10.5px;color:var(--ink-3)">不说模型名，直接给免费方案</span>
      </div>
      <h3 style="font-size:15px;margin-top:7px;">你现在手头要解决哪件麻烦事？</h3>

      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px;">
        ${Object.keys(SCENE_COMPASS_DATA).map(k => `
          <button class="mini-tag ${state.compassTask === k ? "active" : ""}" data-compass-pick="${k}" type="button" style="justify-content:center;padding:6px 4px;">${SCENE_COMPASS_DATA[k].label}</button>
        `).join("")}
      </div>

      <div class="svg-stage-box" style="margin:9px 0 7px;">
        <svg viewBox="0 0 340 62">
          <rect width="340" height="62" fill="#F8FAFC"/>
          ${cur.svgSteps.map((st, i) => {
            const x = 10 + i * 110;
            const cols = ["#C85A1B", "#0B7294", "#0E7A5A"];
            return `
              <rect x="${x}" y="11" width="100" height="40" rx="9" fill="#FFFFFF" stroke="${cols[i]}" stroke-width="1.7"/>
              <text x="${x + 50}" y="35" text-anchor="middle" fill="${cols[i]}" font-size="9.6" font-weight="750">${st}</text>
              ${i < 2 ? `<text x="${x + 101}" y="35" fill="#94A3B8" font-size="11" font-weight="800">→</text>` : ""}
            `;
          }).join("")}
        </svg>
      </div>

      <div class="detail-block" style="margin-top:0;background:var(--emerald-soft);border-color:var(--emerald-border);">
        <h4 style="color:var(--emerald)">首选免费直连工具：${esc(cur.tool)}</h4>
        <p style="color:var(--ink-1);">${esc(cur.why)}</p>
      </div>

      <div class="detail-block">
        <h4>配套万能填空话术（点下方直接复制去用）</h4>
        <p style="color:var(--ink-1);">${esc(cur.prompt)}</p>
      </div>

      <button class="btn-block" id="copyCompassPromptBtn" data-cp="${esc(cur.prompt)}" type="button" style="background:var(--emerald);">📋 一键复制这套话术到微信剪贴板</button>
    `);
  };
  renderInner();
  openSceneCompassSheet._rerender = renderInner;
}

/* 6. 「AI 黑话 3 秒 SVG 动画小词典」（刷朋友圈看到新词点一下 3 秒秒懂） */
const JARGON_DICT = {
  token: {
    name: "Token（词元）",
    plain: "🪙 菜市场大白话：AI 不按『篇』算钱，而是先把你的话像切黄瓜片一样切成小字块（Token）称重计费。100 个汉字大约切出 150 个 Token。",
    svg: `<svg viewBox="0 0 340 104"><rect width="340" height="104" fill="#F8FAFC"/>
      <text x="14" y="20" fill="#C85A1B" font-size="10" font-weight="750">3秒图解：一句话被切成小字块 -> 按块称重算几分钱</text>
      <g><animateTransform attributeName="transform" type="translate" values="0,0; 6,0; 0,0" dur="1.8s" repeatCount="indefinite"/>
        <rect x="20" y="42" width="56" height="32" rx="7" fill="#FEF2EA" stroke="#C85A1B" stroke-width="1.8"/><text x="34" y="62" fill="#C85A1B" font-size="11" font-weight="800">今天</text>
        <rect x="86" y="42" width="56" height="32" rx="7" fill="#E6F4F9" stroke="#0B7294" stroke-width="1.8"/><text x="100" y="62" fill="#0B7294" font-size="11" font-weight="800">天气</text>
        <rect x="152" y="42" width="56" height="32" rx="7" fill="#EAF7F2" stroke="#0E7A5A" stroke-width="1.8"/><text x="166" y="62" fill="#0E7A5A" font-size="11" font-weight="800">真好</text>
      </g>
      <text x="220" y="62" fill="#94A3B8" font-size="13" font-weight="800">→</text>
      <rect x="242" y="36" width="82" height="44" rx="10" fill="#FFFFFF" stroke="#0E7A5A" stroke-width="2"/>
      <text x="255" y="55" fill="#111822" font-size="10" font-weight="800">共 3 块</text>
      <text x="252" y="71" fill="#0E7A5A" font-size="9.5" font-weight="700">≈ ¥0.0001</text></svg>`
  },
  agent: {
    name: "Agent（智能体）",
    plain: "🤖 菜市场大白话：普通聊天 AI 像只动嘴的军师（告诉你怎么订票）；Agent 智能体是长了手脚的助理，自己会去查日历、比价并把表单填好交给你。",
    svg: `<svg viewBox="0 0 340 104"><rect width="340" height="104" fill="#F8FAFC"/>
      <rect x="16" y="28" width="124" height="58" rx="10" fill="#F1F5F9" stroke="#94A3B8"/>
      <text x="28" y="50" fill="#64748B" font-size="10" font-weight="700">普通AI：只动嘴</text>
      <text x="28" y="69" fill="#94A3B8" font-size="9">『建议你自己去查表』</text>
      <rect x="164" y="22" width="160" height="68" rx="11" fill="#EAF7F2" stroke="#0E7A5A" stroke-width="2"/>
      <text x="176" y="43" fill="#0E7A5A" font-size="10.2" font-weight="800">Agent 智能体：长出手脚干活</text>
      <circle cx="190" cy="66" r="10" fill="#FFF" stroke="#0E7A5A"/><text x="186" y="70" font-size="9">查</text>
      <circle cx="242" cy="66" r="10" fill="#FFF" stroke="#C85A1B"/><text x="238" y="70" font-size="9">算</text>
      <circle cx="294" cy="66" r="10" fill="#0E7A5A"/><text x="289" y="70" fill="#FFF" font-size="9">✓</text>
      <circle r="4" fill="#C85A1B"><animate attributeName="cx" values="198;286" dur="1.6s" repeatCount="indefinite"/><animate attributeName="cy" values="66;66" dur="1.6s" repeatCount="indefinite"/></circle></svg>`
  },
  rag: {
    name: "RAG（外挂知识库）",
    plain: "📂 菜市场大白话：让 AI 闭卷默写公司制度肯定会瞎编；RAG 就是先给它一本你们公司的专属文件夹，让它每次先翻到原话再开卷回答！",
    svg: `<svg viewBox="0 0 340 104"><rect width="340" height="104" fill="#F8FAFC"/>
      <rect x="18" y="32" width="84" height="50" rx="8" fill="#FEF2EA" stroke="#C85A1B" stroke-width="1.8"/>
      <text x="29" y="54" fill="#C85A1B" font-size="10" font-weight="800">公司资料夹</text>
      <text x="29" y="70" fill="#64748B" font-size="8.8">报销标准.pdf</text>
      <g><animateTransform attributeName="transform" type="translate" values="0,0; 44,0" dur="1.5s" repeatCount="indefinite"/>
        <rect x="108" y="48" width="38" height="18" rx="4" fill="#C85A1B"/><text x="114" y="60" fill="#FFF" font-size="8.5">翻原话</text>
      </g>
      <rect x="202" y="32" width="120" height="50" rx="10" fill="#EAF7F2" stroke="#0E7A5A" stroke-width="2"/>
      <text x="214" y="53" fill="#0E7A5A" font-size="10" font-weight="800">✓ 开卷有据可查</text>
      <text x="214" y="70" fill="#475467" font-size="9">见第3页：餐补50元</text></svg>`
  },
  halluc: {
    name: "幻觉（Hallucination）",
    plain: "🫧 菜市场大白话：大模型本质是概率接龙，遇到不知道的冷门事有时会为了『把话说圆』一本正经地编假数据。查严肃事实记得点开『联网搜索』！",
    svg: `<svg viewBox="0 0 340 104"><rect width="340" height="104" fill="#FDF7F6"/>
      <rect x="34" y="42" width="76" height="44" rx="10" fill="#FFF" stroke="#C93B2B" stroke-width="1.8"/>
      <text x="48" y="68" fill="#C93B2B" font-size="10.5" font-weight="800">未联网 AI</text>
      <circle cx="152" cy="54" r="14" fill="#FEE2E2" stroke="#C93B2B" stroke-dasharray="3 2">
        <animate attributeName="cy" values="62;34" dur="1.8s" repeatCount="indefinite"/>
        <animate attributeName="opacity" values="1;0.2" dur="1.8s" repeatCount="indefinite"/>
      </circle>
      <text x="184" y="48" fill="#C93B2B" font-size="10.2" font-weight="800">⚠️ 幻觉肥皂泡：硬编假出处</text>
      <text x="184" y="68" fill="#0E7A5A" font-size="9.8" font-weight="700">解药：打开联网搜索 / 喂原文档</text></svg>`
  },
  distill: {
    name: "模型蒸馏（Distillation）",
    plain: "🧪 菜市场大白话：就像特级名师把解题套路浓缩成精华笔记教给小学生，让占内存极小、便宜百倍的小模型也学会大模型的聪明思路。",
    svg: `<svg viewBox="0 0 340 104"><rect width="340" height="104" fill="#F8FAFC"/>
      <circle cx="68" cy="54" r="28" fill="#FEF2EA" stroke="#C85A1B" stroke-width="2"/>
      <text x="46" y="52" fill="#C85A1B" font-size="9.8" font-weight="800">万亿名师</text>
      <text x="48" y="66" fill="#64748B" font-size="8.5">聪明但超贵</text>
      <circle r="4.5" fill="#C85A1B"><animate attributeName="cx" values="102;218" dur="1.4s" repeatCount="indefinite"/><animate attributeName="cy" values="54;54" dur="1.4s" repeatCount="indefinite"/></circle>
      <text x="132" y="42" fill="#C85A1B" font-size="9.2" font-weight="700">传授解题思维链</text>
      <circle cx="252" cy="54" r="19" fill="#EAF7F2" stroke="#0E7A5A" stroke-width="2"/>
      <text x="236" y="57" fill="#0E7A5A" font-size="9.5" font-weight="800">7B小高徒</text></svg>`
  },
  finetune: {
    name: "微调（Fine-tuning）",
    plain: "🩺 菜市场大白话：通用大模型像刚毕业的通才大学生；微调就是拿几千份老中医病历或律所案卷给它开小灶特训，把它练成懂行话的专科老手。",
    svg: `<svg viewBox="0 0 340 104"><rect width="340" height="104" fill="#F8FAFC"/>
      <rect x="22" y="34" width="76" height="44" rx="9" fill="#FFF" stroke="#64748B"/><text x="36" y="60" fill="#475467" font-size="10" font-weight="700">通用毕业生</text>
      <text x="112" y="60" fill="#C85A1B" font-size="10" font-weight="800">+ 特训行业题 →</text>
      <rect x="210" y="30" width="108" height="52" rx="10" fill="#E6F4F9" stroke="#0B7294" stroke-width="2"/>
      <text x="226" y="54" fill="#0B7294" font-size="10.5" font-weight="800">✓ 专科主任专家</text>
      <text x="226" y="70" fill="#475467" font-size="9">严守本行业术语格式</text></svg>`
  }
};

function renderJargonDict() {
  const mount = document.getElementById("svgJargonStageMount");
  const exp = document.getElementById("jargonPlainExplain");
  if (!mount || !exp) return;
  const item = JARGON_DICT[state.jargonTerm] || JARGON_DICT.token;
  mount.innerHTML = item.svg;
  exp.innerHTML = `<span>${esc(item.plain)}</span>`;
}

/* 7. 「烂提问 -> 神提问」3 开关互动动画改装台 */
const BAD_PROMPT_SCENES = {
  summary: {
    bad: "帮我写一份年终工作总结。",
    rolePart: "请你扮演拥有 10 年经验的互联网业务总监，",
    core: "帮我起草一份年终述职总结框架：",
    fmtPart: "按【核心业绩指标达成表、主导攻克的 3 个硬仗(背景/动作/量化结果)、明年 Q1 增长抓手】三段输出，留出填数字的括号，",
    banPart: "全程严禁出现『赋能、抓手、砥砺前行』等假大空套话，句子干脆利落。"
  },
  travel: {
    bad: "帮我做个带老人孩子去成都 3 天的旅游攻略。",
    rolePart: "请你作为熟悉成都本地无障碍与亲子动线的资深向导，",
    core: "定制一份带 65 岁父母与 6 岁孩子的成都 3 天慢节奏攻略：",
    fmtPart: "按每天【上午/午休/下午/不辣餐厅推荐】排成清晰时间表，每天步行不超过 6000 步，",
    banPart: "避开排队超过 40 分钟的网红打卡坑，必须附上雨天室内备选方案。"
  },
  email: {
    bad: "客户拖了半个月没结尾款，帮我写段微信催一下。",
    rolePart: "请你站在高情商资深商务经理的角度，",
    core: "写一段发给合作客户的微信尾款提醒消息：",
    fmtPart: "先一句话同步项目上线后的稳定运行近况，再自然引出财务月底结账核对节点并附上金额空位，",
    banPart: "语气要温和体面不伤和气、不卑不亢，控制在 90 字以内方便手机一眼看完。"
  }
};

function renderPromptMakeover() {
  const mount = document.getElementById("svgPromptMakeoverMount");
  const box = document.getElementById("upgradedPromptBox");
  if (!mount || !box) return;
  const sc = BAD_PROMPT_SCENES[state.badPromptScene] || BAD_PROMPT_SCENES.summary;
  const f = state.pmFlags;
  const activeCount = (f.role ? 1 : 0) + (f.fmt ? 1 : 0) + (f.ban ? 1 : 0);
  const score = activeCount === 0 ? 32 : activeCount === 1 ? 62 : activeCount === 2 ? 84 : 97;
  const col = score >= 80 ? "#0E7A5A" : score >= 60 ? "#C85A1B" : "#C93B2B";
  const verdict = activeCount === 0 ? "烂提问直出：满满 AI 套话，没法直接交差"
    : activeCount === 1 ? "初见成效：有了方向，但排版还不够利落"
    : activeCount === 2 ? "好用了！结构清晰，省掉 80% 返工时间"
    : "🔥 满分神提问：角色+结构+禁空话全齐，一次直出精品！";

  const finalPrompt = activeCount === 0
    ? sc.bad
    : `${f.role ? sc.rolePart : ""}${sc.core}${f.fmt ? sc.fmtPart : ""}${f.ban ? sc.banPart : ""}`;

  mount.innerHTML = `
    <svg viewBox="0 0 340 72">
      <rect width="340" height="72" fill="#F8FAFC"/>
      <text x="14" y="21" fill="${col}" font-size="10.2" font-weight="800">AI 产出可用度评分：${score} 分 · ${verdict}</text>
      <rect x="14" y="34" width="312" height="14" rx="7" fill="#E2E8F0"/>
      <rect x="14" y="34" width="${Math.round((score / 100) * 312)}" height="14" rx="7" fill="${col}">
        <animate attributeName="width" values="30;${Math.round((score / 100) * 312)}" dur="0.45s" fill="freeze"/>
      </rect>
      <text x="16" y="63" fill="#64748B" font-size="9.2">原句仅 ${sc.bad.length} 字 -> 改装后精准锁定 ${activeCount} 层边界约束</text>
    </svg>`;
  box.textContent = finalPrompt;
}

/* 8. 统一事件绑定 */
document.addEventListener("click", e => {
  if (e.target.closest("#wxCapsuleMenuBtn")) { openWechatCapsuleActionSheet(); return; }
  if (e.target.closest("#wxCapsuleCloseBtn")) { closeSheet(); if (state.labOpen) closeLab(); switchTab("feed"); showToast("已返回小程序首页"); return; }

  if (e.target.closest("#openMorningPosterBtn, #wxMenuPoster")) { openMorningPosterSheet(); return; }
  if (e.target.id === "downloadPosterPngBtn") { exportMorningPosterPng(); return; }
  if (e.target.id === "copyMorningWechatTxtBtn") {
    const lines = [
      `【小方格 AI · 今日 60 秒前沿早报】`,
      ...(LIVE_DIGEST_DATA.cn_hot || []).slice(0, 2).map((x, i) => `${i + 1}. ${x}`),
      ...(LIVE_DIGEST_DATA.global_hot || []).slice(0, 1).map(x => `3. ${x}`),
      `👉 微信搜「小方格 AI」小程序：看动画秒懂 AI + 对话造项目`
    ].join("\n");
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(lines).catch(() => {});
    showToast("已复制微信群早报文案，可直接粘贴发群！");
    return;
  }

  if (e.target.closest("#shareSvgWechatBtn, #wxMenuShareFriend")) {
    openWechatWorkShareSheet(currentGeneratedSvgObj);
    return;
  }
  const shareSavedBtn = e.target.closest("[data-share-creation]");
  if (shareSavedBtn) {
    const item = state.savedCreations.find(x => x.id === shareSavedBtn.dataset.shareCreation);
    if (item) openWechatWorkShareSheet(item);
    return;
  }
  if (e.target.id === "copyWxShareInviteBtn") {
    const t = e.target.getAttribute("data-share-title") || "动态SVG作品";
    const msg = `我在【小方格 AI】小程序亲手调教了一个「${t}」动态动画，不用下载点开就能改参数玩！`;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(msg).catch(() => {});
    closeSheet();
    showToast("已复制微信好友分享卡片口令！");
    return;
  }
  if (e.target.closest("#wxMenuFavMiniApp")) {
    closeSheet();
    showToast("⭐ 已添加到「我的小程序」下拉列表！");
    return;
  }

  // 按事找 AI 罗盘
  if (e.target.closest("#openSceneCompassBtn, #openCompassFromKitBtn, #wxMenuCompass")) {
    openSceneCompassSheet();
    return;
  }
  const cpPick = e.target.closest("[data-compass-pick]");
  if (cpPick) {
    state.compassTask = cpPick.dataset.compassPick;
    if (openSceneCompassSheet._rerender) openSceneCompassSheet._rerender();
    return;
  }
  if (e.target.id === "copyCompassPromptBtn") {
    const cp = e.target.getAttribute("data-cp") || "";
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(cp).catch(() => {});
    showToast("已复制到微信剪贴板，打开对应免费 App 粘贴即用！");
    return;
  }

  // 黑话 3 秒动画词典
  if (e.target.closest("#openJargonDictBtn")) {
    switchTab("lab");
    document.querySelectorAll("#labTopicFilter .mini-tag").forEach(b => b.classList.toggle("active", b.dataset.lcat === "jargon"));
    document.querySelectorAll("#view-lab [data-lab-group]").forEach(sec => {
      sec.style.display = sec.dataset.labGroup === "jargon" ? "block" : "none";
    });
    renderJargonDict();
    return;
  }
  const jtermBtn = e.target.closest("[data-jterm]");
  if (jtermBtn) {
    state.jargonTerm = jtermBtn.dataset.jterm;
    document.querySelectorAll("#jargonTermTabs .mini-tag").forEach(b => b.classList.toggle("active", b === jtermBtn));
    renderJargonDict();
    return;
  }
  if (e.target.id === "shareJargonCardBtn") {
    const item = JARGON_DICT[state.jargonTerm] || JARGON_DICT.token;
    openWechatWorkShareSheet({ title: `3秒看懂 ${item.name}`, dur: "3.0", svg: item.svg });
    return;
  }

  // 烂提问 -> 神提问 互动改装台
  const bpsBtn = e.target.closest("[data-bps]");
  if (bpsBtn) {
    state.badPromptScene = bpsBtn.dataset.bps;
    document.querySelectorAll("#badPromptSceneTabs .mini-tag").forEach(b => b.classList.toggle("active", b === bpsBtn));
    renderPromptMakeover();
    return;
  }
  const pmswBtn = e.target.closest("[data-pmsw]");
  if (pmswBtn) {
    const k = pmswBtn.dataset.pmsw;
    state.pmFlags[k] = !state.pmFlags[k];
    const labels = { role: "赋予专家视角", fmt: "锁定清晰结构", ban: "严禁空话爹味" };
    pmswBtn.classList.toggle("on", state.pmFlags[k]);
    pmswBtn.textContent = (state.pmFlags[k] ? "✓ + " : "+ ") + labels[k];
    renderPromptMakeover();
    return;
  }
  if (e.target.id === "copyUpgradedPromptBtn") {
    const txt = (document.getElementById("upgradedPromptBox") || {}).textContent || "";
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
    showToast("已复制神提问到微信剪贴板！");
    return;
  }

  // 小程序合规复制外链
  const wxCopyLink = e.target.closest("[data-wx-copy-link]");
  if (wxCopyLink) {
    const url = wxCopyLink.dataset.wxCopyLink;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).catch(() => {});
    showToast("已复制原文链接，可粘贴至微信或手机浏览器打开");
    return;
  }

  // 微信服务通知订阅模拟
  if (e.target.id === "wxSubscribePushBtn") {
    state.wxPushEnabled = !state.wxPushEnabled;
    e.target.textContent = state.wxPushEnabled ? "✓ 已订阅微信服务通知" : "🔔 开启微信通知";
    showToast(state.wxPushEnabled ? "已授权微信服务通知：新模型发版将第一时间推送给您" : "已暂停微信服务通知推送");
    return;
  }
});

// 初始化渲染词典与提问改装台
renderJargonDict();
renderPromptMakeover();
