"use strict";
/* 模块 06：自由创作与实战 · 参数化 SVG 合成器、做项目/管项目互动 SVG 沙盘与「我的」持久化作品库 */

/* ================= 6. TAB 4 我的 与全局事件绑定 ================= */
const VENDOR_META = [
  { key: "openai", name: "OpenAI 发版与 Codex 信号", sub: "GPT-6.2 系列 · Responses API · 额度重置追踪" },
  { key: "anthropic", name: "Anthropic 发版雷达", sub: "Claude Fable / Opus 5.5 · MCP 协议演进" },
  { key: "google", name: "Google DeepMind 雷达", sub: "Gemini 4 Neon · Nano Banana 3 · Veo 3.1" },
  { key: "deepseek_cn", name: "国产大模型与开源 MoE 追踪", sub: "DeepSeek V4 · Qwen4 · MiniMax M4 · Step 5" }
];

/* ================= 6. 本地持久化作品保险箱 + TAB 5「我的」作品画廊 ================= */
const VAULT_STORAGE_KEY = "fungrid_user_vault_v2";
const LEGACY_VAULT_KEY = "prism_user_vault_v2";
state.s2Scene = "rocket";
state.s2CustomText = "";
state.s2Dur = 2.0;
state.s2Color = "#C85A1B";
state.s2Tier = 2;
state.s2StartAt = performance.now();
state.customProjName = "";

state.savedCreations = [];
state.savedNotes = [];
state.deployedApps = [];

function persistVaultToStorage() {
  try {
    const payload = {
      savedCreations: state.savedCreations,
      savedNotes: state.savedNotes,
      deployedApps: state.deployedApps,
      starredModels: Array.from(state.starredModels),
      bookmarks: Array.from(state.bookmarks),
      unlockedLabs: Array.from(state.unlockedLabs),
      vendorSubs: state.vendorSubs
    };
    localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(payload));
  } catch (_) {}
}

function loadVaultFromStorage() {
  try {
    const raw = localStorage.getItem(VAULT_STORAGE_KEY) || localStorage.getItem(LEGACY_VAULT_KEY);
    if (!raw) return false;
    const p = JSON.parse(raw);
    if (Array.isArray(p.savedCreations)) state.savedCreations = p.savedCreations;
    if (Array.isArray(p.savedNotes)) state.savedNotes = p.savedNotes;
    if (Array.isArray(p.deployedApps)) state.deployedApps = p.deployedApps;
    if (Array.isArray(p.starredModels)) state.starredModels = new Set(p.starredModels);
    if (Array.isArray(p.bookmarks)) state.bookmarks = new Set(p.bookmarks);
    if (Array.isArray(p.unlockedLabs)) state.unlockedLabs = new Set(p.unlockedLabs);
    if (p.vendorSubs && typeof p.vendorSubs === "object") state.vendorSubs = p.vendorSubs;
    return true;
  } catch (_) {
    return false;
  }
}

function downloadRawSvgFile(svgMarkup, filenameBase) {
  const cleanSvg = String(svgMarkup || "").trim().replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ');
  const blob = new Blob([cleanSvg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = (filenameBase || "fungrid-ai-svg") + ".svg";
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 150);
}

function renderMeTab() {
  const unlocked = state.unlockedLabs.size;
  const deployedCnt = Array.isArray(state.deployedApps) ? state.deployedApps.length : 0;
  const totalSavedWorks = state.savedCreations.length + state.savedNotes.length + deployedCnt;
  document.getElementById("labBannerCount").textContent = unlocked;
  document.getElementById("meUnlockedNum").textContent = unlocked;
  document.getElementById("meLevelBadge").textContent = unlocked >= 6 ? "AI 实战指挥官 Lv.6" : unlocked >= 4 ? "黑盒透视者 Lv.4" : "动手创作官 Lv.2";
  document.getElementById("meSubCount").textContent = Object.values(state.vendorSubs).filter(Boolean).length;
  const vCountEl = document.getElementById("meVaultCount");
  if (vCountEl) vCountEl.textContent = totalSavedWorks;
  const navBadge = document.getElementById("meNavVaultBadge");
  if (navBadge) {
    navBadge.textContent = totalSavedWorks;
    navBadge.style.display = totalSavedWorks > 0 ? "inline-flex" : "none";
  }
  if (typeof renderMeDeployedApps === "function") renderMeDeployedApps();

  // 渲染「我的实验室作品与实战方案库」
  const vaultBox = document.getElementById("meLabVaultBox");
  if (vaultBox) {
    const creationsHtml = state.savedCreations.length
      ? state.savedCreations.map(item => {
          const tierNames = ["随口不思考", "浅想回弹", "深度思考精修"];
          return `
            <div class="vault-work-card">
              <div class="vault-svg-thumb">${item.svgMarkup}</div>
              <div style="min-width:0;">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:4px;">
                  <strong style="font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(item.title)}</strong>
                  <span class="tabular" style="font-size:9.8px;color:var(--ink-3);flex-shrink:0;">${esc(item.createdAt)}</span>
                </div>
                <div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:3px;">
                  <span class="badge badge-amber">${item.dur}s 循环</span>
                  <span class="badge badge-emerald">${tierNames[item.tier] || "精修"}</span>
                </div>
                <div style="display:flex;gap:5px;margin-top:6px;flex-wrap:wrap;">
                  <button class="mini-tag active" data-edit-creation="${esc(item.id)}" type="button" style="padding:2.5px 7px;font-size:10px;">▶ 重编</button>
                  <button class="mini-tag" data-share-creation="${esc(item.id)}" type="button" style="padding:2.5px 7px;font-size:10px;color:var(--amber);border-color:var(--amber-border)">📤 晒微信</button>
                  <button class="mini-tag" data-dl-creation="${esc(item.id)}" type="button" style="padding:2.5px 7px;font-size:10px;">⬇ SVG</button>
                  <button class="mini-tag" data-del-creation="${esc(item.id)}" type="button" style="padding:2.5px 6px;font-size:10px;color:var(--coral)">✕</button>
                </div>
              </div>
            </div>
          `;
        }).join("")
      : `<div style="font-size:11.2px;color:var(--ink-3);padding:6px 2px;">还没有保存的 SVG 动画作品，去「图解」输入想法点保存即可留存！</div>`;

    const notesHtml = state.savedNotes.length
      ? `<div style="font-size:11px;font-weight:700;color:var(--ink-3);margin:10px 0 5px;">已保存的实战项目方案与实验记录 (${state.savedNotes.length})</div>
         <div style="display:flex;flex-direction:column;gap:6px;">
           ${state.savedNotes.map(nt => `
             <div class="card-interactive" data-open-note="${esc(nt.id)}" style="padding:8px 9.5px;background:var(--bg-elevated);border:1px solid var(--line);border-radius:9px;display:flex;justify-content:space-between;align-items:center;gap:6px;">
               <div style="min-width:0;">
                 <strong style="font-size:11.5px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(nt.title)}</strong>
                 <span style="font-size:10.3px;color:var(--ink-3);display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(nt.summary)}</span>
               </div>
               <div style="display:flex;align-items:center;gap:5px;flex-shrink:0;">
                 <span style="font-size:10.5px;color:var(--emerald);font-weight:700;">查看 →</span>
                 <button class="mini-tag" data-del-note="${esc(nt.id)}" type="button" style="padding:1px 6px;font-size:10px;color:var(--coral)">✕</button>
               </div>
             </div>
           `).join("")}
         </div>`
      : "";

    vaultBox.innerHTML = `
      <div style="font-size:11px;font-weight:700;color:var(--ink-3);margin-bottom:6px;">我亲手创作的动态 SVG 作品 (${state.savedCreations.length})</div>
      <div style="display:flex;flex-direction:column;gap:7px;">${creationsHtml}</div>
      ${notesHtml}
    `;
  }

  document.getElementById("vendorSubList").innerHTML = VENDOR_META.map(v => `
    <div class="card sub-row">
      <div><strong>${v.name}</strong><span>${v.sub}</span></div>
      <button class="ios-toggle ${state.vendorSubs[v.key] ? "on" : ""}" data-vsub="${v.key}" type="button" aria-label="切换${v.name}"></button>
    </div>
  `).join("");

  const savedModels = Array.from(state.starredModels).map(id => getModelById(id)).filter(Boolean);
  const savedNews = ACTIVE_NEWS_FEED.filter(n => state.bookmarks.has(n.id));
  document.getElementById("meSavedBox").innerHTML = `
    <div style="font-size:11px;font-weight:700;color:var(--ink-3);margin-bottom:5px;">已关注模型档案 (${savedModels.length})</div>
    <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:9px;">
      ${savedModels.length ? savedModels.map(m => `<button class="mini-tag" data-open-model="${esc(m.id)}" type="button">★ ${esc(m.name)} (${esc(m.release.slice(5))})</button>`).join("") : '<span style="font-size:11px;color:var(--ink-3)">暂未关注模型</span>'}
    </div>
    <div style="font-size:11px;font-weight:700;color:var(--ink-3);margin-bottom:5px;">已收藏热点与情报 (${savedNews.length})</div>
    <div style="display:flex;flex-direction:column;gap:5px;">
      ${savedNews.length ? savedNews.map(n => `
        <div class="card-interactive" data-open-news="${esc(n.id)}" style="padding:7px 9px;background:var(--bg-elevated);border-radius:8px;font-size:11.3px;display:flex;justify-content:space-between;">
          <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:255px;">${esc(n.title)}</span>
          <span style="color:var(--amber);font-size:10.5px;font-weight:700;">查看</span>
        </div>
      `).join("") : '<span style="font-size:11px;color:var(--ink-3)">暂无收藏情报</span>'}
    </div>
  `;
}

function openKnowledgeMapSheet() {
  const items = [
    { key: "svg2s", title: "体验 01 · 亲手让 AI 生成 2.0 秒 SVG 动画", sub: "切换指令与思考档位，肉眼看见动画质感跃迁", act: "svg2s_tab" },
    { key: "thinking", title: "体验 02 · 思考等级五档探路与避障动画", sub: "看懂 AI 脑内掉头避坑过程与输出路线差别", act: "thinking" },
    { key: "modality", title: "体验 03 · 文本 / 图像 / 视频 / 原生语音四模态", sub: "拖滑块看清图像去噪、3D 视频守恒与实时声波", act: "modality" },
    { key: "protocol", title: "体验 04 · 协议演进与 MCP / A2A 分工动画", sub: "看数据包流向秒懂查工具与找同伴智能体的区别", act: "protocol" },
    { key: "moe", title: "体验 05 · MoE 稀疏专家路由与省钱缓存动画", sub: "看懂大模型为什么又聪明又能卖白菜价", act: "moe" },
    { key: "playbook", title: "体验 06 · 动画学用 AI 做完整项目与管项目", sub: "5步分块盖楼、切积木拆单与防失忆交接本动画", act: "playbook_tab" }
  ];
  openSheet(`
    <span class="badge badge-emerald">AI 动手体验通关进度 (${state.unlockedLabs.size}/6)</span>
    <h3 style="font-size:15.5px;margin-top:8px;margin-bottom:9px;">用 6 组互动动画彻底玩转 AI</h3>
    <div style="display:flex;flex-direction:column;gap:7px;">
      ${items.map(it => {
        const done = state.unlockedLabs.has(it.key);
        return `
          <div class="card-interactive" data-map-go="${it.act}" style="padding:8.5px 10px;border-radius:10px;border:1px solid ${done ? "var(--emerald-border)" : "var(--line)"};background:${done ? "var(--emerald-soft)" : "var(--bg-elevated)"};display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <div><strong style="font-size:12px;display:block;">${done ? "✓ " : "○ "}${it.title}</strong><span style="font-size:10.5px;color:var(--ink-2)">${it.sub}</span></div>
            <span style="font-size:10.8px;font-weight:700;color:${done ? "var(--emerald)" : "var(--amber)"};flex-shrink:0">${done ? "已体验" : "去试玩 →"}</span>
          </div>
        `;
      }).join("")}
    </div>
  `);
}

/* ================= 7. 参数化自由创作 SVG 实时合成引擎（支持自定义输入、任意秒数、换色与保存） ================= */
state.playbookSub = "clawd";
state.pbMode = "step"; // step | mess
state.pbProj = "app";  // app | web | bot
state.pbStep = 0;      // 0..4
state.wbsDoneCount = 2; // 1..4
state.memMode = "note"; // note | forget
state.gateApproved = false;
state.quickGoal = "anim";
state.costScale = "mini";

const SCENE_DEFAULT_TITLES = {
  rocket: "火箭蓄力升空",
  coffee: "热咖啡袅袅蒸汽",
  bolt: "闪电能量快充",
  cat: "招财萌猫摇手",
  badge: "弹性礼花勋章",
  sun: "拨云见日金波"
};

function detectSceneFromText(txt, fallbackScene) {
  if (!txt) return fallbackScene || "rocket";
  const t = txt.toLowerCase();
  if (/咖啡|茶|杯|拿铁|奶茶|水|热气|蒸汽|coffee/.test(t)) return "coffee";
  if (/闪|电|充|电池|能量|雷|bolt|power/.test(t)) return "bolt";
  if (/猫|狗|宠|兔|招财|爪|cat/.test(t)) return "cat";
  if (/火箭|飞|太空|星|宇航|rocket/.test(t)) return "rocket";
  if (/勾|成功|勋章|完成|打卡|赞|check|ok/.test(t)) return "badge";
  if (/太阳|日|云|天气|早安|海|山|sun/.test(t)) return "sun";
  return "custom";
}

function synthesizeCustomSvgCreation(opts) {
  const dur = Number(opts.dur || 2.0).toFixed(1);
  const durS = dur + "s";
  const col = opts.color || "#C85A1B";
  const tier = opts.tier !== undefined ? Number(opts.tier) : 2;
  const rawText = (opts.customText || "").trim();
  const scene = rawText ? detectSceneFromText(rawText, "custom") : (opts.scene || "rocket");
  const displayTitle = rawText || SCENE_DEFAULT_TITLES[scene] || "自定义动态徽章";
  const shortLabel = esc(displayTitle.slice(0, 10));

  let svg = "";
  if (scene === "coffee") {
    if (tier === 0) {
      svg = `<svg viewBox="0 0 340 148"><rect width="340" height="148" fill="#F4F6F9"/>
        <rect x="136" y="76" width="68" height="46" rx="6" fill="#CBD5E1"/>
        <line x1="170" y1="68" x2="170" y2="38" stroke="#94A3B8" stroke-width="3"><animate attributeName="y2" values="58;28" dur="${durS}" repeatCount="indefinite"/></line>
        <text x="14" y="22" fill="#64748B" font-size="10.2" font-weight="700">${shortLabel} · 未思考：仅画僵硬直线冒气</text></svg>`;
    } else {
      const extraSteam = tier === 2 ? `
        <path d="M150,68 Q142,52 152,38 Q160,26 150,14" fill="none" stroke="${col}" stroke-width="2.6" stroke-linecap="round" opacity="0.7">
          <animateTransform attributeName="transform" type="translate" values="0,8; 0,-12" dur="${durS}" repeatCount="indefinite"/>
          <animate attributeName="opacity" values="0;0.85;0" dur="${durS}" repeatCount="indefinite"/>
        </path>
        <path d="M190,68 Q198,52 188,38 Q180,26 190,14" fill="none" stroke="${col}" stroke-width="2.6" stroke-linecap="round" opacity="0.7">
          <animateTransform attributeName="transform" type="translate" values="0,12; 0,-10" dur="${durS}" repeatCount="indefinite"/>
          <animate attributeName="opacity" values="0;0.8;0" dur="${durS}" repeatCount="indefinite"/>
        </path>
        <circle cx="122" cy="54" r="2.5" fill="${col}" opacity="0.45"><animate attributeName="cy" values="64;34" dur="${durS}" repeatCount="indefinite"/></circle>
        <circle cx="222" cy="60" r="2" fill="#0E7A5A" opacity="0.45"><animate attributeName="cy" values="68;38" dur="${durS}" repeatCount="indefinite"/></circle>` : "";
      svg = `<svg viewBox="0 0 340 148"><rect width="340" height="148" fill="#FAF8F5"/>
        <ellipse cx="170" cy="128" rx="64" ry="8" fill="#E2E8F0"/>
        ${extraSteam}
        <path d="M170,68 Q160,50 172,34 Q182,20 170,10" fill="none" stroke="${col}" stroke-width="3.2" stroke-linecap="round">
          <animateTransform attributeName="transform" type="translate" values="0,6; 0,-14" dur="${durS}" repeatCount="indefinite"/>
          <animate attributeName="opacity" values="0.1;0.95;0" dur="${durS}" repeatCount="indefinite"/>
        </path>
        <g>
          <animateTransform attributeName="transform" type="translate" values="0,0; 0,-3; 0,0" dur="${durS}" repeatCount="indefinite"/>
          <path d="M202,82 C218,82 218,106 202,106" fill="none" stroke="${col}" stroke-width="5" stroke-linecap="round"/>
          <path d="M134,74 L206,74 L198,118 C196,124 144,124 142,118 Z" fill="#FFFFFF" stroke="${col}" stroke-width="2.5"/>
          <ellipse cx="170" cy="74" rx="36" ry="6" fill="#FEF3C7" stroke="${col}" stroke-width="2"/>
          <ellipse cx="170" cy="74" rx="28" ry="3.5" fill="${col}" opacity="0.82"/>
        </g>
        <text x="14" y="21" fill="${col}" font-size="10.2" font-weight="750">✓ ${shortLabel} (${dur}s) · ${tier === 2 ? "三缕交错柔和蒸汽 + 暖杯呼吸高光" : "单股曲线蒸汽升腾"}</text></svg>`;
    }
  } else if (scene === "bolt") {
    if (tier === 0) {
      svg = `<svg viewBox="0 0 340 148"><rect width="340" height="148" fill="#F4F6F9"/>
        <rect x="110" y="58" width="120" height="44" stroke="#94A3B8" fill="#FFF"/>
        <rect x="114" y="62" width="10" height="36" fill="${col}"><animate attributeName="width" values="10;112" dur="${durS}" repeatCount="indefinite"/></rect>
        <text x="14" y="22" fill="#64748B" font-size="10.2" font-weight="700">${shortLabel} · 未思考：基础进度框拉长</text></svg>`;
    } else {
      svg = `<svg viewBox="0 0 340 148"><rect width="340" height="148" fill="#F6FBF9"/>
        ${tier === 2 ? `<circle cx="170" cy="82" r="46" fill="none" stroke="${col}" stroke-width="1.6" opacity="0.35">
          <animate attributeName="r" values="30;62" dur="${durS}" repeatCount="indefinite"/>
          <animate attributeName="opacity" values="0.7;0" dur="${durS}" repeatCount="indefinite"/>
        </circle>` : ""}
        <rect x="96" y="56" width="144" height="52" rx="12" fill="#FFFFFF" stroke="#1E293B" stroke-width="2.4"/>
        <rect x="240" y="72" width="8" height="20" rx="3" fill="#1E293B"/>
        <rect x="103" y="63" width="130" height="38" rx="8" fill="${col}" opacity="0.88">
          <animate attributeName="width" values="14;130;130" keyTimes="0;0.78;1" dur="${durS}" repeatCount="indefinite"/>
        </rect>
        <g transform="translate(170,82)">
          <g><animateTransform attributeName="transform" type="scale" values="0.88;1.22;1" dur="${durS}" repeatCount="indefinite"/>
            <polygon points="4,-20 -12,3 -1,3 -5,20 13,-3 2,-3" fill="#FDE047" stroke="#1E293B" stroke-width="1.5"/>
          </g>
        </g>
        <text x="14" y="21" fill="${col}" font-size="10.2" font-weight="750">✓ ${shortLabel} (${dur}s) · ${tier === 2 ? "能量满格脉冲波纹 + 闪电弹性绽放" : "能量条充盈动画"}</text></svg>`;
    }
  } else if (scene === "cat") {
    svg = `<svg viewBox="0 0 340 148"><rect width="340" height="148" fill="#FEF9F3"/>
      ${tier === 2 ? `<text x="86" y="54" font-size="13" fill="${col}">♥<animate attributeName="y" values="62;34" dur="${durS}" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="${durS}" repeatCount="indefinite"/></text>
      <text x="242" y="58" font-size="12" fill="#0E7A5A">✦<animate attributeName="y" values="66;38" dur="${durS}" repeatCount="indefinite"/></text>` : ""}
      <!-- 招手小猫爪 -->
      <g transform="translate(212,96)">
        <g><animateTransform attributeName="transform" type="rotate" values="-12;28;-12" dur="${durS}" repeatCount="indefinite"/>
          <rect x="-7" y="-34" width="15" height="36" rx="7.5" fill="#FFFFFF" stroke="${col}" stroke-width="2.2"/>
          <circle cx="0.5" cy="-28" r="4" fill="${col}" opacity="0.35"/>
        </g>
      </g>
      <!-- 猫耳与圆润猫脸 -->
      <polygon points="134,58 140,34 158,48" fill="#FFFFFF" stroke="#1E293B" stroke-width="2.2"/>
      <polygon points="206,58 200,34 182,48" fill="#FFFFFF" stroke="#1E293B" stroke-width="2.2"/>
      <polygon points="139,54 143,40 154,49" fill="${col}" opacity="0.45"/>
      <polygon points="201,54 197,40 186,49" fill="${col}" opacity="0.45"/>
      <ellipse cx="170" cy="84" rx="42" ry="36" fill="#FFFFFF" stroke="#1E293B" stroke-width="2.3"/>
      <!-- 灵动眨眼 -->
      <ellipse cx="154" cy="80" rx="4" ry="4.5" fill="#1E293B">${tier >= 1 ? `<animate attributeName="ry" values="4.5;4.5;0.6;4.5" keyTimes="0;0.7;0.82;1" dur="${durS}" repeatCount="indefinite"/>` : ""}</ellipse>
      <ellipse cx="186" cy="80" rx="4" ry="4.5" fill="#1E293B">${tier >= 1 ? `<animate attributeName="ry" values="4.5;4.5;0.6;4.5" keyTimes="0;0.7;0.82;1" dur="${durS}" repeatCount="indefinite"/>` : ""}</ellipse>
      <path d="M164,92 Q170,98 176,92" fill="none" stroke="${col}" stroke-width="2.2" stroke-linecap="round"/>
      <rect x="148" y="116" width="44" height="10" rx="5" fill="${col}"/>
      <circle cx="170" cy="121" r="5" fill="#FBBF24" stroke="#1E293B" stroke-width="1.4"/>
      <text x="14" y="21" fill="${col}" font-size="10.2" font-weight="750">✓ ${shortLabel} (${dur}s) · 摇爪招手 + 自然眨眼互动</text></svg>`;
  } else if (scene === "custom") {
    // 任意自定义文字：动态星环 + 浮动彩粒 + 专属脉冲发光徽章
    svg = `<svg viewBox="0 0 340 148"><rect width="340" height="148" fill="#F8FAFC"/>
      ${tier >= 1 ? `<circle cx="170" cy="82" r="46" fill="none" stroke="${col}" stroke-width="1.6" stroke-dasharray="8 6">
        <animateTransform attributeName="transform" type="rotate" from="0 170 82" to="360 170 82" dur="${durS}" repeatCount="indefinite"/>
      </circle>` : ""}
      ${tier === 2 ? `<circle cx="170" cy="82" r="34" fill="none" stroke="#0E7A5A" stroke-width="1.5" opacity="0.4">
        <animate attributeName="r" values="28;58" dur="${durS}" repeatCount="indefinite"/>
        <animate attributeName="opacity" values="0.75;0" dur="${durS}" repeatCount="indefinite"/>
      </circle>
      <circle cx="88" cy="56" r="4" fill="${col}"><animate attributeName="cy" values="66;44;66" dur="${durS}" repeatCount="indefinite"/></circle>
      <circle cx="252" cy="96" r="4" fill="#0E7A5A"><animate attributeName="cy" values="86;108;86" dur="${durS}" repeatCount="indefinite"/></circle>` : ""}
      <g transform="translate(170,82)">
        <g><animateTransform attributeName="transform" type="scale" values="${tier === 0 ? "1;1" : "0.92;1.08;0.98;1"}" dur="${durS}" repeatCount="indefinite"/>
          <rect x="-78" y="-22" width="156" height="44" rx="22" fill="#FFFFFF" stroke="${col}" stroke-width="2.6"/>
          <text x="0" y="5" text-anchor="middle" fill="${col}" font-size="13" font-weight="800">✦ ${shortLabel} ✦</text>
        </g>
      </g>
      <text x="14" y="21" fill="${col}" font-size="10.2" font-weight="750">✓ 专属定制动画：「${shortLabel}」(${dur}s 循环)</text></svg>`;
  } else if (scene === "rocket") {
    if (tier === 0) {
      svg = `<svg viewBox="0 0 340 148"><rect width="340" height="148" fill="#F4F6F9"/>
        <line x1="60" y1="128" x2="280" y2="128" stroke="#CBD5E1" stroke-width="2"/>
        <g><animateTransform attributeName="transform" type="translate" values="0,28; 0,-36" dur="${durS}" repeatCount="indefinite"/>
          <polygon points="170,42 154,66 186,66" fill="#94A3B8"/><rect x="156" y="66" width="28" height="36" fill="#CBD5E1" stroke="#64748B" stroke-width="1.5"/>
        </g><text x="16" y="22" fill="#64748B" font-size="10.2" font-weight="700">${shortLabel} · 未思考：僵硬匀速平移</text></svg>`;
    } else if (tier === 1) {
      svg = `<svg viewBox="0 0 340 148"><rect width="340" height="148" fill="#F8FAFC"/>
        <ellipse cx="170" cy="130" rx="58" ry="6" fill="#E2E8F0"/>
        <g><animateTransform attributeName="transform" type="translate" keyTimes="0;0.2;0.85;1" values="0,24; 0,30; 0,-6; 0,-10" calcMode="spline" keySplines="0.4 0 0.6 1; 0.22 1 0.36 1; 0.4 0 1 1" dur="${durS}" repeatCount="indefinite"/>
          <path d="M163,98 Q170,124 177,98 Z" fill="#F59E0B"><animate attributeName="d" values="M164,98 Q170,110 176,98 Z; M160,98 Q170,132 180,98 Z; M164,98 Q170,118 176,98 Z" dur="0.35s" repeatCount="indefinite"/></path>
          <path d="M170,38 C156,54 155,78 156,96 L184,96 C185,78 184,54 170,38 Z" fill="#FFFFFF" stroke="${col}" stroke-width="2"/>
          <path d="M156,82 L145,98 L156,95 Z M184,82 L195,98 L184,95 Z" fill="${col}"/><circle cx="170" cy="68" r="6.5" fill="#E6F4F9" stroke="#0B7294" stroke-width="2"/>
        </g><text x="14" y="21" fill="${col}" font-size="10.2" font-weight="750">${shortLabel} (${dur}s) · 下蹲蓄力 + 加速冲天曲线</text></svg>`;
    } else {
      svg = `<svg viewBox="0 0 340 148"><rect width="340" height="148" fill="#F1F8FC"/>
        <g opacity="0.75"><animateTransform attributeName="transform" type="translate" values="0,-24; 0,48" dur="${durS}" repeatCount="indefinite"/>
          <path d="M42,48 Q52,36 66,42 Q78,34 90,46 Q98,48 94,56 L38,56 Z" fill="#FFFFFF"/><path d="M242,28 Q254,16 268,23 Q280,17 290,28 L238,28 Z" fill="#FFFFFF"/>
        </g>
        <rect x="122" y="130" width="96" height="5" rx="2.5" fill="#CBD5E1"/>
        <circle cx="152" cy="128" r="5" fill="#FFFFFF" stroke="#CBD5E1"><animate attributeName="cx" values="164;118" dur="${durS}" repeatCount="indefinite"/><animate attributeName="r" values="3;14" dur="${durS}" repeatCount="indefinite"/><animate attributeName="opacity" values="0.95;0" dur="${durS}" repeatCount="indefinite"/></circle>
        <circle cx="188" cy="128" r="5" fill="#FFFFFF" stroke="#CBD5E1"><animate attributeName="cx" values="176;222" dur="${durS}" repeatCount="indefinite"/><animate attributeName="r" values="3;14" dur="${durS}" repeatCount="indefinite"/><animate attributeName="opacity" values="0.95;0" dur="${durS}" repeatCount="indefinite"/></circle>
        <g><animateTransform attributeName="transform" type="translate" keyTimes="0;0.18;0.82;1" values="0,28; 0,34; 0,-4; 0,-7" calcMode="spline" keySplines="0.4 0 0.6 1; 0.18 0.96 0.32 1; 0.4 0 1 1" dur="${durS}" repeatCount="indefinite"/>
          <path d="M159,96 Q170,136 181,96 Z" fill="${col}" opacity="0.9"><animate attributeName="d" values="M161,96 Q170,114 179,96 Z; M156,96 Q170,142 184,96 Z; M160,96 Q170,124 180,96 Z" dur="0.24s" repeatCount="indefinite"/></path>
          <path d="M164,96 Q170,120 176,96 Z" fill="#FBBF24"/>
          <path d="M155,78 L141,97 L156,94 Z M185,78 L199,97 L184,94 Z" fill="${col}"/>
          <path d="M170,32 C154,50 153,75 155,96 L185,96 C187,75 186,50 170,32 Z" fill="#FFFFFF" stroke="#1E293B" stroke-width="2"/>
          <path d="M170,32 C163,43 161,50 160,53 L180,53 C179,50 177,43 170,32 Z" fill="${col}"/>
          <circle cx="170" cy="68" r="7.5" fill="#E6F4F9" stroke="#0B7294" stroke-width="2.2"/>
        </g>
        <g opacity="0.9"><animateTransform attributeName="transform" type="translate" values="0,-60; 0,95" dur="${durS}" repeatCount="indefinite"/>
          <path d="M196,72 Q210,56 228,65 Q244,56 258,72 L192,72 Z" fill="#FFFFFF"/>
        </g>
        <text x="14" y="21" fill="${col}" font-size="10.2" font-weight="750">✓ ${shortLabel} (${dur}s) · 蓄力尾焰 + 气浪与双层视差云</text></svg>`;
    }
  } else if (scene === "badge") {
    const rays = tier === 2 ? [0, 45, 90, 135, 180, 225, 270, 315].map((deg, idx) => {
      const rad = (deg * Math.PI) / 180;
      const x1 = (170 + Math.cos(rad) * 38).toFixed(1), y1 = (80 + Math.sin(rad) * 38).toFixed(1);
      const x2 = (170 + Math.cos(rad) * 56).toFixed(1), y2 = (80 + Math.sin(rad) * 56).toFixed(1);
      return `<circle r="3.5" fill="${idx % 2 === 0 ? col : "#0E7A5A"}">
        <animate attributeName="cx" values="${x1};${x1};${x2};${x2}" keyTimes="0;0.45;0.85;1" dur="${durS}" repeatCount="indefinite"/>
        <animate attributeName="cy" values="${y1};${y1};${y2};${y2}" keyTimes="0;0.45;0.85;1" dur="${durS}" repeatCount="indefinite"/>
        <animate attributeName="opacity" values="0;0;1;0" keyTimes="0;0.45;0.65;1" dur="${durS}" repeatCount="indefinite"/></circle>`;
    }).join("") : "";
    svg = `<svg viewBox="0 0 340 148"><rect width="340" height="148" fill="#F8FAFC"/>
      ${rays}
      <g transform="translate(170,80)"><g>
        ${tier >= 1 ? `<animateTransform attributeName="transform" type="scale" values="0.72;1.14;0.96;1;1" keyTimes="0;0.45;0.62;0.78;1" dur="${durS}" repeatCount="indefinite"/>` : ""}
        <circle cx="0" cy="0" r="33" fill="#FFFFFF" stroke="${col}" stroke-width="3.6" stroke-dasharray="212" stroke-dashoffset="${tier === 0 ? 0 : 212}">
          ${tier >= 1 ? `<animate attributeName="stroke-dashoffset" values="212;0;0" keyTimes="0;0.42;1" dur="${durS}" repeatCount="indefinite"/>` : ""}
        </circle>
        <polyline points="-15,0 -4,11 17,-11" fill="none" stroke="${col}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="60" stroke-dashoffset="60">
          <animate attributeName="stroke-dashoffset" values="60;60;0;0" keyTimes="0;0.38;0.68;1" dur="${durS}" repeatCount="indefinite"/>
        </polyline>
      </g></g>
      <text x="14" y="21" fill="${col}" font-size="10.2" font-weight="750">✓ ${shortLabel} (${dur}s) · ${tier === 2 ? "描边 + 果冻回弹 + 八向星粒" : "基础打勾动画"}</text></svg>`;
  } else {
    svg = `<svg viewBox="0 0 340 148"><rect width="340" height="148" fill="#FEF6EC"/>
      <g><animateTransform attributeName="transform" type="translate" values="170,114; 170,58; 170,60" keyTimes="0;0.72;1" dur="${durS}" repeatCount="indefinite"/>
        ${tier === 2 ? `<circle cx="0" cy="0" r="32" fill="#FDE68A" opacity="0.55"><animate attributeName="r" values="26;35;29" dur="${durS}" repeatCount="indefinite"/></circle>` : ""}
        <circle cx="0" cy="0" r="21" fill="${col}"/>
      </g>
      ${tier === 2 ? `<g><animateTransform attributeName="transform" type="translate" values="0,0; -44,0; -44,0" keyTimes="0;0.75;1" dur="${durS}" repeatCount="indefinite"/><path d="M106,68 Q120,52 138,60 Q152,52 165,68 Z" fill="#FFFFFF" stroke="#E2E8F0"/></g>
      <g><animateTransform attributeName="transform" type="translate" values="0,0; 44,0; 44,0" keyTimes="0;0.75;1" dur="${durS}" repeatCount="indefinite"/><path d="M172,66 Q186,50 204,58 Q218,52 230,66 Z" fill="#FFFFFF" stroke="#E2E8F0"/></g>` : ""}
      <path d="M0,108 Q82,78 166,104 Q256,74 340,106 L340,122 L0,122 Z" fill="#0E7A5A"/>
      <rect x="0" y="120" width="340" height="28" fill="#E6F4F9"/>
      <line x1="144" y1="129" x2="196" y2="129" stroke="${col}" stroke-width="2.6" stroke-linecap="round"/>
      <text x="14" y="21" fill="${col}" font-size="10.2" font-weight="750">✓ ${shortLabel} (${dur}s) · 拨云见日 + 远山湖面波光</text></svg>`;
  }

  const tierPromptLabel = tier === 0 ? "直接画" : tier === 1 ? "加入果冻弹性缓动曲线" : "开启深度思考，加入蓄力回弹曲线、主次光影粒子与层次遮挡";
  const prompt = `请${tierPromptLabel}，帮我用单文件 SVG 创作一个 ${dur} 秒循环播放的「${displayTitle}」动画，主色调使用 ${col}，要求代码可直接保存打开预览。`;
  const brain = tier === 0
    ? "未开思考 · 0.2秒拼出最基础几何移动"
    : tier === 1
      ? `浅层思考 · 匹配 ${dur}s 弹性回弹物理节奏`
      : `深度思考 · 规划「${displayTitle}」的 ${dur}s 缓动、主色 ${col} 与多层动态粒子`;
  const tip = `💡 当前为你实时生成的专属配置：主题「${displayTitle}」· 周期 ${dur}秒 · 点下方绿按钮即可永久存入「我的」作品库！`;

  return { svg, prompt, brain, tip, title: displayTitle, scene, dur };
}

let currentGeneratedSvgObj = null;

function renderSvg2sPlayground() {
  const mount = document.getElementById("svg2sCanvasMount");
  if (!mount) return;
  state.s2StartAt = performance.now();
  currentGeneratedSvgObj = synthesizeCustomSvgCreation({
    scene: state.s2Scene,
    customText: state.s2CustomText,
    dur: state.s2Dur,
    color: state.s2Color,
    tier: state.s2Tier
  });
  mount.innerHTML = currentGeneratedSvgObj.svg;
  document.getElementById("svg2sBrainStatus").textContent = currentGeneratedSvgObj.brain;
  document.getElementById("svg2sPlainNote").innerHTML = `<span>${esc(currentGeneratedSvgObj.tip)}</span>`;
  document.getElementById("svg2sPromptText").textContent = "生成指令：" + currentGeneratedSvgObj.prompt;
  const durLbl = document.getElementById("svgDurLabel");
  if (durLbl) durLbl.textContent = Number(state.s2Dur).toFixed(1) + "s";
}

/* 思考等级下方：小白一秒看懂的「AI 规划小车避障路线 SVG 动画对比」 */
function renderInlineThinkRoadSvg() {
  const box = document.getElementById("inlineThinkRoadSvg");
  if (!box) return;
  const lv = state.inlineEffort;
  if (lv === 0) {
    box.innerHTML = `
      <svg viewBox="0 0 340 76" aria-label="不思考直接撞上陷阱">
        <rect width="340" height="76" fill="#FDF8F6"/>
        <text x="12" y="17" fill="#C93B2B" font-size="10" font-weight="750">实际产出画面：不思考抢答 -> 没看前方路障直接撞车！</text>
        <circle cx="32" cy="48" r="9" fill="#0B7294"/><text x="28" y="52" fill="#FFF" font-size="9" font-weight="700">起</text>
        <!-- 施工路障 -->
        <rect x="156" y="34" width="26" height="28" rx="4" fill="#FEE2E2" stroke="#C93B2B" stroke-width="2"/>
        <text x="162" y="52" fill="#C93B2B" font-size="12" font-weight="800">✕</text>
        <circle cx="306" cy="48" r="9" fill="#EAF7F2" stroke="#0E7A5A" stroke-width="1.8"/><text x="297" y="51" fill="#0E7A5A" font-size="8.5" font-weight="700">终点</text>
        <!-- 撞车红线与卡死小球 -->
        <line x1="42" y1="48" x2="152" y2="48" stroke="#C93B2B" stroke-width="2.5" stroke-dasharray="4 3"/>
        <circle cx="50" cy="48" r="6" fill="#C93B2B">
          <animate attributeName="cx" values="44;148;144;148" keyTimes="0;0.55;0.75;1" dur="1.6s" repeatCount="indefinite"/>
        </circle>
      </svg>`;
  } else if (lv === 1) {
    box.innerHTML = `
      <svg viewBox="0 0 340 76" aria-label="浅思考擦碰绕远路">
        <rect width="340" height="76" fill="#FFFBF5"/>
        <text x="12" y="17" fill="#C85A1B" font-size="10" font-weight="750">实际产出画面：浅想 1 秒 -> 勉强躲开大坑，但绕了弯路</text>
        <circle cx="32" cy="48" r="9" fill="#0B7294"/><text x="28" y="52" fill="#FFF" font-size="9" font-weight="700">起</text>
        <rect x="156" y="34" width="26" height="28" rx="4" fill="#FEE2E2" stroke="#C93B2B" stroke-width="1.6"/>
        <text x="164" y="52" fill="#C93B2B" font-size="11" font-weight="700">坑</text>
        <circle cx="306" cy="48" r="9" fill="#0E7A5A"/><text x="301" y="52" fill="#FFF" font-size="8.5" font-weight="700">终</text>
        <path id="lowRoadPath" d="M42,48 L138,48 L148,24 L235,68 L296,48" fill="none" stroke="#C85A1B" stroke-width="2.2"/>
        <circle r="5.5" fill="#C85A1B"><animateMotion dur="2s" repeatCount="indefinite" path="M42,48 L138,48 L148,24 L235,68 L296,48"/></circle>
      </svg>`;
  } else {
    const extraNote = lv === 4
      ? "极限想19秒：连周边3条小胡同都验了一遍 (难题超稳，简单题没必要花这钱)"
      : "✓ 深想探路：先派虚线探出路障打叉掉头，再走最优绿线丝滑直达终点！";
    box.innerHTML = `
      <svg viewBox="0 0 340 76" aria-label="深度思考先探路避坑再最优通关">
        <rect width="340" height="76" fill="#F4FBF8"/>
        <text x="12" y="17" fill="#0E7A5A" font-size="9.8" font-weight="750">${extraNote}</text>
        <circle cx="32" cy="50" r="9" fill="#0B7294"/><text x="28" y="54" fill="#FFF" font-size="9" font-weight="700">起</text>
        <rect x="156" y="36" width="26" height="26" rx="4" fill="#FEE2E2" stroke="#C93B2B" stroke-width="1.5"/>
        <text x="164" y="53" fill="#C93B2B" font-size="10.5" font-weight="700">坑</text>
        <!-- 脑内探路被剪枝的虚线 -->
        <line x1="42" y1="50" x2="152" y2="50" stroke="#94A3B8" stroke-width="1.4" stroke-dasharray="3 3"/>
        <text x="112" y="46" fill="#C93B2B" font-size="8.5" font-weight="700">脑内试错掉头✕</text>
        <!-- 验证通过的最优平滑绿线 -->
        <path d="M42,50 C96,18 238,18 296,50" fill="none" stroke="#0E7A5A" stroke-width="2.6"/>
        <circle r="6" fill="#0E7A5A"><animateMotion dur="1.8s" repeatCount="indefinite" path="M42,50 C96,18 238,18 296,50"/></circle>
        <circle cx="306" cy="50" r="9" fill="#0E7A5A"/><text x="301" y="54" fill="#FFF" font-size="8.5" font-weight="700">终</text>
      </svg>`;
  }
}

/* TAB 3 子视图 1：全 SVG 动画学做完整项目（5 步盖楼拼装车间 vs 乱提要求塌楼） */
const BUILD_PROJ_NAMES = { app: "个人记账小程序", web: "AI 修图收款网站", bot: "24h 自动客服助手" };
const BUILD_STEP_DATA = [
  {
    title: "第 01 步 · 别急着写代码，先让 AI 反问你补漏",
    tip: "💡 小白最容易踩的坑是上来就说『帮我做个记账软件』。正确做法是先让 AI 向你提 5 个问题，把没想到的细节聊清楚写成清单。",
    prompt: proj => `我想做一个「${proj}」，先不要写代码！请你站在产品专家的角度向我提 5 个关键问题，帮我把功能清单理清楚。`
  },
  {
    title: "第 02 步 · 先让 AI 搭空骨架（定好几个页面和表格）",
    tip: "🏗️ 就像装修先砌墙排管线：让 AI 先把空页面导航和数据表列出来给你看一眼，确认顺眼了再往里填功能。",
    prompt: proj => `根据刚才确定的清单，请先帮「${proj}」搭出干净的页面导航骨架和数据字段表，暂时不用写复杂逻辑，让我先看整体结构。`
  },
  {
    title: "第 03 步 · 像拼乐高一样，一次只让 AI 拼好一个功能块",
    tip: "🧩 秘诀：每次对话只让 AI 专心做好 1 个小模块（比如先做好记一笔账，测通了再做统计饼图），稳扎稳打绝不返工！",
    prompt: proj => `骨架没问题！现在我们只做「${proj}」的第 1 个核心功能块，其他模块先不动，做完告诉我怎么点按测试。`
  },
  {
    title: "第 04 步 · 换另一个 AI 当质检员，拿着放大镜捉虫",
    tip: "🔍 自己写文章很难发现错别字，AI 也一样！把做好的功能发给另一个深度思考 AI，专门帮你查漏补缺。",
    prompt: proj => `请开启深度思考，扮演挑剔的质检员，帮我检查「${proj}」目前的代码有没有漏掉空状态、报错提示或手机屏幕适配问题。`
  },
  {
    title: "第 05 步 · 一键部署上线，拿链接分享给朋友用！",
    tip: "🚀 最后让 AI 一步步教你免费挂到云端（如 Cloudflare / Vercel），几分钟就能生成真实网址在手机上打开体验！",
    prompt: proj => `「${proj}」本地测试都通过啦！请用零基础能看懂的步骤，一步步教我把它免费部署成手机能直接访问的在线网址。`
  }
];

function getCurrentBuildProjName() {
  return state.customProjName ? state.customProjName : BUILD_PROJ_NAMES[state.pbProj];
}

function renderBuildProjectSvg() {
  const mount = document.getElementById("svgBuildStageMount");
  if (!mount) return;
  const projName = getCurrentBuildProjName();

  if (state.pbMode === "mess") {
    mount.innerHTML = `
      <svg viewBox="0 0 340 144" aria-label="乱提要求导致AI项目崩塌反例动画">
        <rect width="340" height="144" fill="#FDF6F5"/>
        <!-- 左边飞来一团乱麻需求 -->
        <rect x="14" y="36" width="88" height="72" rx="10" fill="#FEE2E2" stroke="#C93B2B" stroke-width="1.6"/>
        <text x="22" y="58" fill="#9E281B" font-size="10" font-weight="750">一口气塞20条：</text>
        <text x="22" y="74" fill="#B83223" font-size="9.2">加登录+支付+图表</text>
        <text x="22" y="88" fill="#B83223" font-size="9.2">+换皮肤+改架构...</text>
        <!-- 中间晕头转向的 AI 机器人 -->
        <g transform="translate(152,74)">
          <animateTransform attributeName="transform" type="translate" values="150,74; 155,72; 149,75; 152,74" dur="0.45s" repeatCount="indefinite"/>
          <rect x="-20" y="-20" width="40" height="38" rx="10" fill="#FFFFFF" stroke="#C93B2B" stroke-width="2"/>
          <text x="-13" y="4" fill="#C93B2B" font-size="13" font-weight="800"> @_@ </text>
          <text x="-16" y="-26" fill="#C93B2B" font-size="11" font-weight="800">??? 乱了</text>
        </g>
        <!-- 右边歪斜坍塌的楼层积木 -->
        <g transform="translate(262,88)">
          <rect x="-36" y="14" width="72" height="20" rx="4" fill="#CBD5E1"/>
          <rect x="-32" y="-8" width="68" height="20" rx="4" fill="#FCA5A5" transform="rotate(-11)"/>
          <g>
            <animateTransform attributeName="transform" type="rotate" values="8;26;8" dur="1.4s" repeatCount="indefinite"/>
            <rect x="-28" y="-32" width="64" height="20" rx="4" fill="#EF4444"/>
            <text x="-18" y="-18" fill="#FFF" font-size="9.5" font-weight="700">报错崩塌!</text>
          </g>
        </g>
        <text x="14" y="21" fill="#C93B2B" font-size="10.4" font-weight="750">✕ 常见翻车：不拆步骤全丢给 AI，改了后面把前面全撞坏</text>
      </svg>`;
    document.getElementById("pbStepBadgeTitle").textContent = "反面教材：为什么很多人用 AI 做大项目会崩？";
    document.getElementById("pbStepPlainTip").innerHTML = `<span>⚠️ 就像盖房子不画图纸直接往里倒水泥！点右上角切回 <b>「分步盖楼(稳)」</b> 看正确姿势。</span>`;
    document.getElementById("pbStepStarterPrompt").textContent = "切回「分步盖楼(稳)」，即可复制每一步的稳赢大白话指令。";
    return;
  }

  const st = state.pbStep;
  const stepInfo = BUILD_STEP_DATA[st];
  let stageSvg = "";

  if (st === 0) {
    stageSvg = `
      <svg viewBox="0 0 340 144">
        <rect width="340" height="144" fill="#F8FAFC"/>
        <text x="14" y="20" fill="#C85A1B" font-size="10.4" font-weight="750">01 动画：你说个大概想法 -> AI 主动提问帮你生成清晰蓝图</text>
        <rect x="16" y="48" width="76" height="52" rx="10" fill="#FEF2EA" stroke="#C85A1B" stroke-width="1.6"/>
        <text x="25" y="70" fill="#111822" font-size="10" font-weight="700">我想做个</text>
        <text x="23" y="85" fill="#C85A1B" font-size="9.5" font-weight="700">${projName.slice(0, 6)}</text>
        <!-- AI 提问机器人 -->
        <g class="svg-float">
          <rect x="134" y="46" width="64" height="56" rx="14" fill="#FFFFFF" stroke="#0B7294" stroke-width="2"/>
          <circle cx="154" cy="68" r="4" fill="#0B7294"/><circle cx="178" cy="68" r="4" fill="#0B7294"/>
          <text x="144" y="90" fill="#0B7294" font-size="9.5" font-weight="700">AI 提问官</text>
          <circle cx="144" cy="34" r="8" fill="#EAF7F2" stroke="#0E7A5A"/><text x="141" y="38" fill="#0E7A5A" font-size="10" font-weight="800">?</text>
          <circle cx="188" cy="34" r="8" fill="#FEF2EA" stroke="#C85A1B"/><text x="185" y="38" fill="#C85A1B" font-size="10" font-weight="800">?</text>
        </g>
        <!-- 右侧动态浮现的蓝图卷轴 -->
        <rect x="234" y="34" width="90" height="86" rx="9" fill="#FFFFFF" stroke="#0E7A5A" stroke-width="2"/>
        <text x="246" y="52" fill="#0E7A5A" font-size="10" font-weight="800">✓ 功能蓝图单</text>
        <rect x="246" y="61" width="64" height="6" rx="3" fill="#0E7A5A" opacity="0.8">
          <animate attributeName="width" values="10;64;64" dur="1.8s" repeatCount="indefinite"/>
        </rect>
        <rect x="246" y="74" width="52" height="6" rx="3" fill="#0B7294" opacity="0.65">
          <animate attributeName="width" values="0;52;52" dur="1.8s" repeatCount="indefinite"/>
        </rect>
        <rect x="246" y="87" width="58" height="6" rx="3" fill="#C85A1B" opacity="0.65">
          <animate attributeName="width" values="0;58;58" dur="1.8s" repeatCount="indefinite"/>
        </rect>
        <line x1="94" y1="74" x2="130" y2="74" stroke="#C85A1B" stroke-width="2" stroke-dasharray="4 3"/>
        <line x1="200" y1="74" x2="230" y2="74" stroke="#0E7A5A" stroke-width="2" stroke-dasharray="4 3"/>
      </svg>`;
  } else if (st === 1) {
    stageSvg = `
      <svg viewBox="0 0 340 144">
        <rect width="340" height="144" fill="#F8FAFC"/>
        <text x="14" y="20" fill="#0B7294" font-size="10.4" font-weight="750">02 动画：四面飞入空框架，先把手机页面骨架咔哒锁死</text>
        <rect x="128" y="28" width="84" height="106" rx="12" fill="#FFFFFF" stroke="#1E293B" stroke-width="2.2"/>
        <rect x="136" y="38" width="68" height="14" rx="4" fill="#E6F4F9" stroke="#0B7294" stroke-dasharray="3 2">
          <animate attributeName="y" values="24;38;38" dur="1.6s" repeatCount="indefinite"/>
        </rect>
        <rect x="136" y="58" width="68" height="42" rx="5" fill="#FEF2EA" stroke="#C85A1B" stroke-dasharray="3 2">
          <animate attributeName="x" values="112;136;136" dur="1.6s" repeatCount="indefinite"/>
        </rect>
        <rect x="136" y="106" width="68" height="18" rx="4" fill="#EAF7F2" stroke="#0E7A5A" stroke-dasharray="3 2">
          <animate attributeName="y" values="124;106;106" dur="1.6s" repeatCount="indefinite"/>
        </rect>
        <text x="24" y="78" fill="#475467" font-size="10" font-weight="700">先定导航格</text>
        <text x="232" y="78" fill="#0E7A5A" font-size="10" font-weight="700">再定数据抽屉</text>
      </svg>`;
  } else if (st === 2) {
    stageSvg = `
      <svg viewBox="0 0 340 144">
        <rect width="340" height="144" fill="#F8FAFC"/>
        <text x="14" y="20" fill="#0E7A5A" font-size="10.4" font-weight="750">03 动画：分工小机器人一块块把功能积木嵌进骨架点亮</text>
        <rect x="132" y="28" width="76" height="106" rx="12" fill="#FFFFFF" stroke="#1E293B" stroke-width="2.2"/>
        <rect x="140" y="38" width="60" height="16" rx="4" fill="#0E7A5A"/><text x="147" y="49" fill="#FFF" font-size="8.5" font-weight="700">✓ 模块1已好</text>
        <!-- 正在滑入的第2块积木 -->
        <g>
          <animateTransform attributeName="transform" type="translate" values="-62,0; 0,0; 0,0" keyTimes="0;0.65;1" dur="1.8s" repeatCount="indefinite"/>
          <rect x="140" y="60" width="60" height="34" rx="5" fill="#FEF2EA" stroke="#C85A1B" stroke-width="1.8"/>
          <text x="146" y="81" fill="#C85A1B" font-size="9" font-weight="750">拼入模块 2</text>
        </g>
        <rect x="140" y="100" width="60" height="22" rx="4" fill="#F1F5F9" stroke="#CBD5E1" stroke-dasharray="3 2"/>
        <circle cx="52" cy="77" r="18" fill="#FEF2EA" stroke="#C85A1B" stroke-width="1.8"/>
        <text x="38" y="81" fill="#C85A1B" font-size="9.5" font-weight="750">AI 工兵</text>
        <text x="224" y="81" fill="#0E7A5A" font-size="10" font-weight="700">测通一块再下一块</text>
      </svg>`;
  } else if (st === 3) {
    stageSvg = `
      <svg viewBox="0 0 340 144">
        <rect width="340" height="144" fill="#F8FAFC"/>
        <text x="14" y="20" fill="#0B7294" font-size="10.4" font-weight="750">04 动画：换第 2 个质检 AI 拿放大镜上下扫描，把隐藏小虫修成绿盾</text>
        <rect x="128" y="28" width="84" height="106" rx="12" fill="#FFFFFF" stroke="#0B7294" stroke-width="2.2"/>
        <rect x="138" y="40" width="64" height="22" rx="4" fill="#EAF7F2"/>
        <rect x="138" y="68" width="64" height="26" rx="4" fill="#EAF7F2"/>
        <!-- 放大镜上下扫描动画 -->
        <g>
          <animateTransform attributeName="transform" type="translate" values="0,-16; 0,26; 0,-16" dur="2s" repeatCount="indefinite"/>
          <circle cx="170" cy="74" r="17" fill="rgba(11,114,148,0.12)" stroke="#0B7294" stroke-width="2.5"/>
          <line x1="182" y1="86" x2="196" y2="100" stroke="#0B7294" stroke-width="3" stroke-linecap="round"/>
        </g>
        <text x="228" y="76" fill="#0E7A5A" font-size="10.5" font-weight="750">✓ 漏洞已清零</text>
        <text x="22" y="76" fill="#0B7294" font-size="10" font-weight="700">交叉挑刺更稳</text>
      </svg>`;
  } else {
    stageSvg = `
      <svg viewBox="0 0 340 144">
        <rect width="340" height="144" fill="#F2FBF7"/>
        <text x="14" y="20" fill="#0E7A5A" font-size="10.5" font-weight="750">05 动画：「${projName}」正式点亮上线，全球手机随时可打开！</text>
        <circle cx="170" cy="82" r="46" fill="none" stroke="#0E7A5A" stroke-width="1.5" opacity="0.3">
          <animate attributeName="r" values="36;58" dur="1.6s" repeatCount="indefinite"/>
          <animate attributeName="opacity" values="0.6;0" dur="1.6s" repeatCount="indefinite"/>
        </circle>
        <rect x="132" y="30" width="76" height="104" rx="12" fill="#FFFFFF" stroke="#0E7A5A" stroke-width="2.4"/>
        <rect x="140" y="40" width="60" height="16" rx="4" fill="#0E7A5A"/>
        <text x="148" y="51" fill="#FFF" font-size="8.5" font-weight="700">ONLINE ✓</text>
        <rect x="140" y="62" width="60" height="36" rx="5" fill="#FEF2EA" stroke="#C85A1B"/>
        <text x="146" y="84" fill="#C85A1B" font-size="9.5" font-weight="750">${projName.slice(0, 5)}</text>
        <rect x="140" y="104" width="60" height="18" rx="9" fill="#0B7294"/>
        <text x="151" y="116" fill="#FFF" font-size="8.5" font-weight="700">立即体验</text>
      </svg>`;
  }

  mount.innerHTML = stageSvg;
  document.getElementById("pbStepBadgeTitle").textContent = stepInfo.title;
  document.getElementById("pbStepPlainTip").innerHTML = `<span>${stepInfo.tip}</span>`;
  document.getElementById("pbStepStarterPrompt").textContent = "发给 AI：" + stepInfo.prompt(projName);
}

/* TAB 3 子视图 2：全 SVG 动画学用 AI 管理项目（切积木拆单 · 防失忆交接本 · 红绿灯安全门） */
function renderWbsSliceSvg() {
  const mount = document.getElementById("svgWbsStageMount");
  if (!mount) return;
  const blocks = ["① 画首页 20分", "② 核心页 30分", "③ 接数据 30分", "④ 测体验 20分"];
  const pct = Math.round((state.wbsDoneCount / 4) * 100);
  const dash = Math.round((pct / 100) * 138);
  mount.innerHTML = `
    <svg viewBox="0 0 340 128" style="cursor:pointer;" id="wbsInteractiveSvg" aria-label="点击推进拆单积木进度">
      <rect width="340" height="128" fill="#F8FAFC"/>
      <!-- 左侧大目标进拆单漏斗 -->
      <rect x="12" y="36" width="58" height="56" rx="9" fill="#FEF2EA" stroke="#C85A1B" stroke-width="1.8"/>
      <text x="20" y="61" fill="#C85A1B" font-size="9.8" font-weight="800">大项目</text>
      <text x="18" y="76" fill="#475467" font-size="8.5">AI自动切块</text>
      <path d="M74,64 L94,64" stroke="#C85A1B" stroke-width="2" stroke-dasharray="3 2"/>
      <!-- 中间 4 块可点击小积木 -->
      ${blocks.map((lbl, idx) => {
        const done = idx < state.wbsDoneCount;
        const y = 14 + idx * 26;
        return `
          <g data-wbs-idx="${idx}">
            <rect x="98" y="${y}" width="136" height="21" rx="6" fill="${done ? "#EAF7F2" : "#FFFFFF"}" stroke="${done ? "#0E7A5A" : "#CBD5E1"}" stroke-width="1.6"/>
            <text x="108" y="${y + 14}" fill="${done ? "#0E7A5A" : "#475467"}" font-size="9.8" font-weight="700">${done ? "✓ " : "○ "}${lbl}</text>
          </g>`;
      }).join("")}
      <!-- 右侧实时圆形进度环 -->
      <circle cx="288" cy="64" r="22" fill="none" stroke="#E2E8F0" stroke-width="5"/>
      <circle cx="288" cy="64" r="22" fill="none" stroke="#0E7A5A" stroke-width="5" stroke-linecap="round" transform="rotate(-90 288 64)" stroke-dasharray="${dash} 140"/>
      <text x="${pct === 100 ? 273 : 276}" y="68" fill="#0E7A5A" font-size="10.5" font-weight="800">${pct}%</text>
    </svg>`;
}

function renderMemoryNoteSvg() {
  const mount = document.getElementById("svgMemoryStageMount");
  const cap = document.getElementById("memAnimCaption");
  if (!mount || !cap) return;
  if (state.memMode === "note") {
    mount.innerHTML = `
      <svg viewBox="0 0 340 124" aria-label="带交接本跨窗口零失忆接力动画">
        <rect width="340" height="124" fill="#F4FBF8"/>
        <!-- 1号窗口 AI -->
        <rect x="16" y="42" width="66" height="50" rx="10" fill="#FFFFFF" stroke="#0B7294" stroke-width="1.8"/>
        <text x="26" y="65" fill="#0B7294" font-size="9.5" font-weight="750">第1天 AI</text>
        <text x="24" y="80" fill="#64748B" font-size="8.5">盖好第1层</text>
        <!-- 发光的进度交接本传递动画 -->
        <g>
          <animateTransform attributeName="transform" type="translate" values="0,0; 52,0; 52,0" keyTimes="0;0.65;1" dur="2s" repeatCount="indefinite"/>
          <rect x="92" y="48" width="44" height="36" rx="6" fill="#FEF2EA" stroke="#C85A1B" stroke-width="2"/>
          <text x="98" y="69" fill="#C85A1B" font-size="9" font-weight="800">交接本</text>
        </g>
        <!-- 2号新窗口 AI 稳稳盖第2层 -->
        <rect x="196" y="42" width="62" height="50" rx="10" fill="#FFFFFF" stroke="#0E7A5A" stroke-width="1.8"/>
        <text x="205" y="65" fill="#0E7A5A" font-size="9.5" font-weight="750">第2天新AI</text>
        <text x="205" y="80" fill="#0E7A5A" font-size="8.5">秒懂接力!</text>
        <!-- 右侧稳稳叠高的两层楼 -->
        <rect x="274" y="70" width="52" height="22" rx="4" fill="#0B7294"/><text x="285" y="84" fill="#FFF" font-size="8.8" font-weight="700">第1层</text>
        <rect x="274" y="44" width="52" height="22" rx="4" fill="#0E7A5A">
          <animate attributeName="y" values="28;44;44" dur="2s" repeatCount="indefinite"/>
        </rect>
        <text x="285" y="58" fill="#FFF" font-size="8.8" font-weight="700">第2层</text>
        <text x="14" y="20" fill="#0E7A5A" font-size="10" font-weight="750">✓ 收工前让 AI 写份《交接本》，新开窗口秒懂接力</text>
      </svg>`;
    cap.textContent = "秘诀：长对话聊久了 AI 会变笨又费钱。每次收工让它总结一份《已完成+下一步交接单》，新开窗口第一句发给它，立马满血接力！";
  } else {
    mount.innerHTML = `
      <svg viewBox="0 0 340 124" aria-label="没带交接本导致第二天AI失忆乱改">
        <rect width="340" height="124" fill="#FDF6F5"/>
        <rect x="16" y="44" width="66" height="48" rx="10" fill="#E2E8F0"/>
        <text x="24" y="71" fill="#64748B" font-size="9.5">昨天AI下班</text>
        <text x="104" y="70" fill="#C93B2B" font-size="10" font-weight="750">空手换新窗口 ✕</text>
        <rect x="196" y="44" width="62" height="48" rx="10" fill="#FFFFFF" stroke="#C93B2B" stroke-width="1.8"/>
        <text x="206" y="66" fill="#C93B2B" font-size="10" font-weight="800">新AI: ???</text>
        <text x="203" y="81" fill="#B83223" font-size="8.5">重头乱改一通</text>
        <rect x="274" y="70" width="52" height="22" rx="4" fill="#FCA5A5" transform="rotate(14 300 81)"/>
        <text x="14" y="20" fill="#C93B2B" font-size="10" font-weight="750">✕ 没留交接本：新窗口 AI 失忆瞎猜，把旧界面改乱</text>
      </svg>`;
    cap.textContent = "反例：不留交接文档直接开新对话，新 AI 只能瞎猜，经常把昨天调好的样式和逻辑推翻重改。";
  }
}

function renderGateTrafficSvg() {
  const mount = document.getElementById("svgGateStageMount");
  if (!mount) return;
  const open = state.gateApproved;
  mount.innerHTML = `
    <svg viewBox="0 0 340 118" aria-label="人机协同红绿灯安全门动画">
      <rect width="340" height="118" fill="#F8FAFC"/>
      <!-- 上方绿灯全自动快车道 -->
      <line x1="16" y1="38" x2="324" y2="38" stroke="#A7F3D0" stroke-width="12" stroke-linecap="round"/>
      <text x="18" y="21" fill="#0E7A5A" font-size="9.8" font-weight="750">🟢 绿灯自动跑：写初稿 / 排版 / 查错别字 / 总结日报</text>
      <g>
        <animateTransform attributeName="transform" type="translate" values="0,0; 245,0" dur="2.1s" repeatCount="indefinite"/>
        <rect x="22" y="29" width="56" height="18" rx="9" fill="#0E7A5A"/>
        <text x="31" y="41" fill="#FFF" font-size="8.8" font-weight="700">自动飞驰</text>
      </g>

      <!-- 下方红绿灯人工审批车道 -->
      <line x1="16" y1="92" x2="324" y2="92" stroke="#FED7AA" stroke-width="12" stroke-linecap="round"/>
      <text x="18" y="72" fill="#C85A1B" font-size="9.8" font-weight="750">${open ? "🟢 你已点头批准：安全抬杆放行！" : "🔴 红灯必停等你点头：删数据 / 改价格 / 正式上线"}</text>
      <!-- 闸机与栏杆 -->
      <rect x="206" y="78" width="10" height="26" rx="3" fill="#1E293B"/>
      <circle cx="211" cy="83" r="3" fill="${open ? "#10B981" : "#EF4444"}"/>
      <line x1="211" y1="86" x2="${open ? 236 : 211}" y2="${open ? 60 : 108}" stroke="${open ? "#0E7A5A" : "#C93B2B"}" stroke-width="4" stroke-linecap="round"/>
      <!-- 待审批任务胶囊 -->
      <g>
        <animateTransform attributeName="transform" type="translate" values="${open ? "122,0; 252,0" : "18,0; 124,0; 124,0"}" dur="1.8s" repeatCount="indefinite"/>
        <rect x="20" y="83" width="64" height="18" rx="9" fill="${open ? "#0E7A5A" : "#C93B2B"}"/>
        <text x="28" y="95" fill="#FFF" font-size="8.8" font-weight="700">${open ? "已批准通过" : "正式发版?"}</text>
      </g>
    </svg>`;
}

/* TAB 3 子视图 3：零术语一键上手指令生成器 + 奶茶级项目总成本直观图解 */
const QUICK_GOALS = {
  anim: {
    steps: ["1. 说清2秒时长", "2. 要蓄力回弹", "3. 让AI给SVG代码"],
    prompt: "请开启深度思考，帮我用单文件 SVG 做一个 2 秒循环播放的精致小动画（主题：火箭升空/成功打勾）：要求带蓄力回弹节奏和柔和层次感，直接输出保存就能在浏览器打开看到的完整代码。"
  },
  tool: {
    steps: ["1. 先不写代码", "2. 让AI提5个问题", "3. 分模块逐个做"],
    prompt: "我是编程新手，想从零做一个实用的网页小工具。请先不要直接写代码！先向我提 5 个简单问题帮我理清界面和功能，等我回答后，我们再分步骤一块一块做出来。"
  },
  plan: {
    steps: ["1. 丢出大目标", "2. 切成30分钟小块", "3. 标明先后顺序"],
    prompt: "我要推进一个新项目，请帮我当项目管家：把这个大目标拆解成每块不超过 30 分钟就能完成的小任务积木，标清楚先做哪块再做哪块，以及每块做完怎么检查算合格。"
  },
  handover: {
    steps: ["1. 收工前发这句", "2. 浓缩成150字", "3. 下次开新窗贴上"],
    prompt: "今天我们先做到这里！请帮我写一份 150 字以内的《项目进度交接本》，包含：1.今天已经做完确认不能乱改的部分；2.我们定下的核心规矩；3.下次新开窗口第 1 步接着做什么。"
  }
};

function renderQuickStarterKit() {
  const g = QUICK_GOALS[state.quickGoal];
  const mount = document.getElementById("svgQuickRecipeMount");
  if (mount) {
    mount.innerHTML = `
      <svg viewBox="0 0 340 68">
        <rect width="340" height="68" fill="#F8FAFC"/>
        ${g.steps.map((s, i) => {
          const x = 10 + i * 110;
          const cols = ["#C85A1B", "#0B7294", "#0E7A5A"];
          return `
            <rect x="${x}" y="14" width="100" height="40" rx="9" fill="#FFFFFF" stroke="${cols[i]}" stroke-width="1.6"/>
            <text x="${x + 9}" y="38" fill="${cols[i]}" font-size="9.6" font-weight="750">${s}</text>
            ${i < 2 ? `<text x="${x + 102}" y="38" fill="#94A3B8" font-size="11" font-weight="800">→</text>` : ""}
          `;
        }).join("")}
      </svg>`;
  }
  const card = document.getElementById("quickGoalPromptCard");
  if (card) card.textContent = g.prompt;

  // 奶茶级直观成本 SVG 图解
  const costMount = document.getElementById("svgCostCompareMount");
  if (!costMount) return;
  const cfg = state.costScale === "mini"
    ? { price: "约 ¥6 ~ ¥12", eq: "不到半杯奶茶钱！", smartCost: 26, wasteCost: 130, desc: "日常小页面用国产高性价比模型 + 关键一步开深度思考" }
    : state.costScale === "app"
      ? { price: "约 ¥75 ~ ¥140", eq: "约一顿简餐，省下上万元外包费", smartCost: 54, wasteCost: 210, desc: "启用交接本与记忆缓存，比全程乱开最贵模型立省 80%" }
      : { price: "约 ¥220 ~ ¥380", eq: "全套多角色 AI 虚拟团队干一个月", smartCost: 82, wasteCost: 250, desc: "小模型跑测试写文档 + 旗舰模型审架构核心安全" };

  document.getElementById("kitTotalCostBadge").textContent = cfg.price;
  costMount.innerHTML = `
    <svg viewBox="0 0 340 108">
      <rect width="340" height="108" fill="#F8FAFC"/>
      <text x="14" y="21" fill="#111822" font-size="10.5" font-weight="750">${cfg.price} · ${cfg.eq}</text>
      <!-- 聪明分层用法条 -->
      <text x="14" y="48" fill="#0E7A5A" font-size="9.8" font-weight="700">会用技巧(省80%)</text>
      <rect x="104" y="37" width="${cfg.smartCost}" height="14" rx="7" fill="#0E7A5A">
        <animate attributeName="width" values="10;${cfg.smartCost}" dur="0.6s" fill="freeze"/>
      </rect>
      <text x="${112 + cfg.smartCost}" y="48" fill="#0E7A5A" font-size="9.8" font-weight="800">${cfg.price}</text>
      <!-- 无脑乱聊浪费条 -->
      <text x="14" y="74" fill="#94A3B8" font-size="9.8" font-weight="600">不拆步乱聊浪费</text>
      <rect x="104" y="63" width="${cfg.wasteCost - 30}" height="14" rx="7" fill="#FCA5A5"/>
      <text x="14" y="96" fill="#475467" font-size="9.5">${cfg.desc}</text>
    </svg>`;
}

function renderAllPlaybookViews() {
  if (typeof renderClawdWorkbench === "function") renderClawdWorkbench();
  renderBuildProjectSvg();
  renderWbsSliceSvg();
  renderMemoryNoteSvg();
  renderGateTrafficSvg();
  renderQuickStarterKit();
}

function switchPlaybookSubView(subId) {
  state.playbookSub = subId;
  state.unlockedLabs.add("playbook");
  document.querySelectorAll("#playbookSubNav .seg-btn").forEach(b => b.classList.toggle("active", b.dataset.psub === subId));
  document.querySelectorAll("#view-playbook .subview-pane").forEach(p => p.classList.toggle("active", p.id === "psub-" + subId));
  renderAllPlaybookViews();
  renderMeTab();
}
