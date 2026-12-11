"use strict";
/* 模块 04：Tab 4 模型库 · 选型处方、API 账单计算器、五维雷达、吐字赛跑与同题 SVG 作品橱窗 */

/* ================= 4. 选型处方 · 账单计算器 · 雷达 PK · 双盲擂台 ================= */
function getRxPrescription(task, pref) {
  if (task === "coding") {
    if (pref === "saving") return ["Qwen4 35B A3B / DeepSeek V4 Pro + Sonnet 5.5 兜底", "极致省钱路线：90% 常规代码走国产高性价比 MoE，疑难并发问题再切 Sonnet 5.5，研发成本直降 85%。"];
    if (pref === "maxiq") return ["Claude Fable 5.2 / Opus 5.5 + GPT-6.2 Astra 交叉终审", "天花板智商路线：常驻 Adaptive 高思考档，跨数十个模块重构一次成功率最高。"];
    return ["Claude Sonnet 5.5 / GPT-6.2 Sol ($2/$10) + 95% 缓存锚点", "均衡主力路线：配合缓读 $0.10/M，多轮代码改写既快又不心疼钱包。"];
  }
  if (task === "longdoc") {
    if (pref === "saving") return ["Kimi K3.1 Pro ($0.253/M 输入) 或 DeepSeek V4.1 Flash", "读厚书少输出绝佳之选：喂入一整部《三体》级别财报（1M 窗口）输入费仅需约 ¥1.8 元人民币！"];
    return ["Gemini 4 Neon ($3/$15 · 五模态) / Claude Opus 5.5 + 缓存", "支持直接把音频录音、长视频与几百页 PDF 混在一起交叉提问，首轮建缓存后追问极省。"];
  }
  if (task === "highqps") {
    return ["Qwen4 35B A3B ($0.024/M) / DeepSeek V4.1 Flash + 关闭思考", "高并发分类抽取切忌开启深度思考！关掉思考后 0.3 秒直出，千万次调用仅几十元成本。"];
  }
  return ["Nano Banana 3 思考排字构图 -> Veo 3.1 ($0.15~$0.40/秒) 出音画成片", "先用带思考链的生图模型锁死人物服装与海报文字首帧，再交由 3D 视频管线一次性合成带环境音效短片。"];
}

function fmtMoney(usd) {
  const v = state.currency === "CNY" ? usd * USD_CNY : usd;
  const s = state.currency === "CNY" ? "¥" : "$";
  if (v === 0) return s + "0.00 (免费)";
  if (v < 0.01) return s + v.toFixed(4);
  if (v < 1) return s + v.toFixed(3);
  return s + v.toFixed(2);
}

function renderCalculator() {
  const prefNames = { saving: "偏好：极致省钱", balanced: "偏好：均衡主力", maxiq: "偏好：天花板智商" };
  document.getElementById("rxPrefBadge").textContent = prefNames[state.budgetPref];
  const [title, desc] = getRxPrescription(state.rxTask, state.budgetPref);
  document.getElementById("rxOutputBox").innerHTML = `<strong>${title}</strong><span>${desc}</span>`;

  const inM = Number(document.getElementById("mInRange").value);
  const outM = Number(document.getElementById("mOutRange").value);
  const cachePct = Number(document.getElementById("mCacheRange").value) / 100;

  document.getElementById("mInLabel").textContent = inM.toFixed(1) + " M";
  document.getElementById("mOutLabel").textContent = outM.toFixed(2) + " M";
  document.getElementById("mCacheLabel").textContent = Math.round(cachePct * 100) + "%";

  const basePool = ACTIVE_CATALOG.filter(m => !m.isPerSec && !m.isDynamicPrice && !(m.inR === 0 && m.outR === 0));
  const mainstreamPool = basePool.filter(m => state.starredModels.has(m.id) || (m.aaIntel !== null && m.aaIntel >= 32) || m.release >= "2026-01-01");
  const tokenModels = mainstreamPool.length >= 8 ? mainstreamPool : basePool;
  const rows = tokenModels.map(m => {
    const hitR = m.cacheRead !== null ? m.cacheRead : m.inR;
    const inCost = inM * (1 - cachePct) * m.inR + inM * cachePct * hitR;
    const outCost = outM * m.outR;
    return { ...m, hitR, inCost, outCost, total: inCost + outCost };
  }).sort((a, b) => a.total - b.total).slice(0, 12);

  const maxT = Math.max(...rows.map(r => r.total), 0.0001);
  document.getElementById("mobilePriceList").innerHTML = rows.map(r => {
    const wIn = Math.max(1.5, (r.inCost / maxT) * 100);
    const wOut = Math.max(1.5, (r.outCost / maxT) * 100);
    const outPct = Math.round((r.outCost / Math.max(r.total, 0.00001)) * 100);
    return `
      <div class="mp-item card-interactive" data-open-model="${esc(r.id)}">
        <div class="mp-top">
          <strong>${esc(r.name)} <span style="font-size:10px;color:var(--ink-3);font-weight:500">· ${esc(r.release.slice(5))}</span></strong>
          <span class="mp-cost">${fmtMoney(r.total)}</span>
        </div>
        <div class="mp-bar">
          <div class="mp-in" style="width:${wIn}%"></div>
          <div class="mp-out" style="width:${wOut}%"></div>
        </div>
        <div class="mp-sub">
          <span>入$${r.inR} / 出$${r.outR} (缓读$${r.hitR})</span>
          <span>输出税占 ${outPct}%</span>
        </div>
      </div>
    `;
  }).join("");
}

function initPkSelects() {
  const selA = document.getElementById("pkModelA");
  const selB = document.getElementById("pkModelB");
  const sortedAll = ACTIVE_CATALOG
    .filter(m => !m.isPerSec && !m.isDynamicPrice)
    .slice()
    .sort((a, b) => b.release.localeCompare(a.release));
  const list = sortedAll.slice(0, 140);
  [state.pkA, state.pkB].forEach(pid => {
    const found = getModelById(pid);
    if (found && !found.isPerSec && !list.some(x => x.id === found.id)) list.unshift(found);
  });
  const opts = list.map(m => `<option value="${esc(m.id)}">${esc(m.name)} (${esc(m.vendor)})</option>`).join("");
  selA.innerHTML = opts;
  selB.innerHTML = opts;
  const resolvedA = getModelById(state.pkA);
  const resolvedB = getModelById(state.pkB);
  selA.value = (resolvedA && list.some(x => x.id === resolvedA.id)) ? resolvedA.id : (list[0] ? list[0].id : "");
  selB.value = (resolvedB && list.some(x => x.id === resolvedB.id)) ? resolvedB.id : (list[1] ? list[1].id : selA.value);
  state.pkA = selA.value;
  state.pkB = selB.value;
  selA.onchange = () => { state.pkA = selA.value; drawPkRadar(); startPkSpeedRace(); };
  selB.onchange = () => { state.pkB = selB.value; drawPkRadar(); startPkSpeedRace(); };
}

function toFiveRadar(m) {
  const intel = m.aaIntel ? Math.min(99, m.aaIntel + 36) : m.bars[0] * 10;
  const code = m.aaCode ? Math.min(99, m.aaCode + 36) : m.bars[1] * 10;
  const mem = m.bars[2] * 10;
  const cheap = m.bars[3] * 10;
  const speed = Math.min(98, 52 + m.bars[3] * 4.5);
  return [intel, code, mem, speed, cheap];
}

function drawPkRadar() {
  const canvas = document.getElementById("pkRadarCanvas");
  if (!canvas) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = 336, H = 204;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, W, H);

  const mA = getModelById(state.pkA) || ACTIVE_CATALOG[0];
  const mB = getModelById(state.pkB) || ACTIVE_CATALOG[1] || ACTIVE_CATALOG[0];
  const dims = ["智力指数", "编程能力", "记忆容量", "响应极速", "价格亲民"];
  const cx = W / 2, cy = 111, R = 64;

  [0.35, 0.68, 1].forEach(level => {
    ctx.strokeStyle = "rgba(15, 23, 36, 0.10)";
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      const x = cx + Math.cos(ang) * R * level, y = cy + Math.sin(ang) * R * level;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.stroke();
  });

  ctx.font = "600 10.2px -apple-system, PingFang SC, sans-serif";
  dims.forEach((lbl, i) => {
    const ang = -Math.PI / 2 + (i * Math.PI * 2) / 5;
    ctx.strokeStyle = "rgba(15, 23, 36, 0.08)";
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ang) * R, cy + Math.sin(ang) * R); ctx.stroke();
    const lx = cx + Math.cos(ang) * (R + 24), ly = cy + Math.sin(ang) * (R + 14);
    ctx.fillStyle = "#475467";
    const tw = ctx.measureText(lbl).width;
    ctx.fillText(lbl, lx - tw / 2, ly + 4);
  });

  function plotPoly(scores, stroke, fill) {
    ctx.strokeStyle = stroke; ctx.fillStyle = fill; ctx.lineWidth = 2;
    ctx.beginPath();
    scores.forEach((sc, i) => {
      const ang = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      const r = (sc / 100) * R;
      const x = cx + Math.cos(ang) * r, y = cy + Math.sin(ang) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  plotPoly(toFiveRadar(mA), "#C85A1B", "rgba(200, 90, 27, 0.16)");
  plotPoly(toFiveRadar(mB), "#0E7A5A", "rgba(14, 122, 90, 0.15)");

  ctx.font = "700 10px -apple-system, PingFang SC, sans-serif";
  ctx.fillStyle = "#C85A1B"; ctx.fillText("● " + mA.name, 10, 17);
  ctx.fillStyle = "#0E7A5A";
  const bw = ctx.measureText("● " + mB.name).width;
  ctx.fillText("● " + mB.name, W - bw - 10, 17);

  document.getElementById("pkVerdictText").innerHTML =
    `<b style="color:var(--amber)">${esc(mA.name)}</b> (${esc(mA.release)} · ${esc(calcBlendCny(mA))}) 对决 <b style="color:var(--emerald)">${esc(mB.name)}</b> (${esc(mB.release)} · ${esc(calcBlendCny(mB))})：用高速高性价比模型承接日常吞吐，疑难问题再切高思考旗舰。`;
}

/* 擂台新增 1：双模型同题实时吐字流速赛跑动画器 */
function startPkSpeedRace() {
  const box = document.getElementById("pkSpeedRaceArena");
  if (!box) return;
  if (pkRaceTimer) clearInterval(pkRaceTimer);
  const mA = getModelById(state.pkA) || ACTIVE_CATALOG[0];
  const mB = getModelById(state.pkB) || ACTIVE_CATALOG[1] || ACTIVE_CATALOG[0];
  const eA = deriveModelExperienceProfile(mA);
  const eB = deriveModelExperienceProfile(mB);

  const raceText = "周末露营建议下午四点扎营，避开风口背风搭天幕，入夜气温降至16度记得备防风外套与暖光营灯。";
  box.innerHTML = `
    <div class="race-lane">
      <div class="race-head">
        <strong style="color:var(--amber)">● ${esc(mA.name)}</strong>
        <span class="tabular" id="pkRaceStatA" style="font-size:10.2px;color:var(--ink-3)">首字 ${eA.ttft}s · ${eA.tps} 字/秒</span>
      </div>
      <div class="race-bar-track"><div class="race-bar-fill" id="pkRaceFillA" style="background:var(--amber)"></div></div>
      <div class="race-stream-txt" id="pkRaceTxtA">预备...</div>
    </div>
    <div class="race-lane">
      <div class="race-head">
        <strong style="color:var(--emerald)">● ${esc(mB.name)}</strong>
        <span class="tabular" id="pkRaceStatB" style="font-size:10.2px;color:var(--ink-3)">首字 ${eB.ttft}s · ${eB.tps} 字/秒</span>
      </div>
      <div class="race-bar-track"><div class="race-bar-fill" id="pkRaceFillB" style="background:var(--emerald)"></div></div>
      <div class="race-stream-txt" id="pkRaceTxtB">预备...</div>
    </div>
  `;

  let wA = Math.round((eA.ttft * 1000) / 70), wB = Math.round((eB.ttft * 1000) / 70);
  let iA = 0, iB = 0, winner = null;
  const stepA = Math.max(1, Math.round(eA.tps / 25));
  const stepB = Math.max(1, Math.round(eB.tps / 25));

  pkRaceTimer = setInterval(() => {
    const fA = document.getElementById("pkRaceFillA"), tA = document.getElementById("pkRaceTxtA"), sA = document.getElementById("pkRaceStatA");
    const fB = document.getElementById("pkRaceFillB"), tB = document.getElementById("pkRaceTxtB"), sB = document.getElementById("pkRaceStatB");
    if (!fA || !fB) { clearInterval(pkRaceTimer); return; }

    if (wA > 0) { wA--; tA.textContent = `⏳ 首字思考等待中 (${eA.ttft}s)...`; }
    else if (iA < raceText.length) {
      iA = Math.min(raceText.length, iA + stepA);
      fA.style.width = Math.round((iA / raceText.length) * 100) + "%";
      tA.textContent = raceText.slice(0, iA) + (iA < raceText.length ? " ▍" : "");
      if (iA >= raceText.length && !winner) { winner = "A"; sA.innerHTML = `<b style="color:var(--amber)">🏆 率先冲线 (${eA.tps}字/s)</b>`; }
    }

    if (wB > 0) { wB--; tB.textContent = `⏳ 首字思考等待中 (${eB.ttft}s)...`; }
    else if (iB < raceText.length) {
      iB = Math.min(raceText.length, iB + stepB);
      fB.style.width = Math.round((iB / raceText.length) * 100) + "%";
      tB.textContent = raceText.slice(0, iB) + (iB < raceText.length ? " ▍" : "");
      if (iB >= raceText.length && !winner) { winner = "B"; sB.innerHTML = `<b style="color:var(--emerald)">🏆 率先冲线 (${eB.tps}字/s)</b>`; }
    }

    if (iA >= raceText.length && iB >= raceText.length) clearInterval(pkRaceTimer);
  }, 70);
}

/* 擂台新增 2：同题动态 SVG 作品审美橱窗（周末露营动态天气卡三档直观对比） */
function renderSvgShowcase() {
  const mount = document.getElementById("svgShowcaseMount");
  const note = document.getElementById("showcaseVerdictNote");
  if (!mount || !note) return;

  if (state.showcaseTier === "lite") {
    mount.innerHTML = `
      <svg viewBox="0 0 340 132" aria-label="轻量小模型直出露营卡">
        <rect width="340" height="132" fill="#F4F6F9"/>
        <rect x="34" y="18" width="272" height="96" fill="#FFFFFF" stroke="#94A3B8" stroke-width="1.5"/>
        <polygon points="88,46 62,88 114,88" fill="#CBD5E1"/>
        <text x="136" y="56" fill="#334155" font-size="13" font-weight="700">周六露营天气：晴</text>
        <text x="136" y="78" fill="#64748B" font-size="11">温度：16°C  风力：微风</text>
        <text x="136" y="96" fill="#94A3B8" font-size="9.5">无动画 / 配色单调几何框</text>
      </svg>`;
    note.textContent = "轻量小模型直出：0.4秒极速完成任务，信息没错，但只画了基础灰白方框与三角形，适合后台数据清洗而非做前端界面。";
  } else if (state.showcaseTier === "mid") {
    mount.innerHTML = `
      <svg viewBox="0 0 340 132" aria-label="主流均衡模型产出露营卡">
        <rect width="340" height="132" fill="#F8FAFC"/>
        <rect x="24" y="14" width="292" height="104" rx="14" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"/>
        <circle cx="66" cy="50" r="14" fill="#F59E0B">
          <animate attributeName="r" values="13;15.5;13" dur="2s" repeatCount="indefinite"/>
        </circle>
        <polygon points="84,64 58,100 110,100" fill="#0E7A5A"/>
        <polygon points="84,74 73,100 95,100" fill="#FEF3C7"/>
        <text x="132" y="48" fill="#111822" font-size="13.5" font-weight="800">莫干山星空露营 · 16°C</text>
        <text x="132" y="69" fill="#0E7A5A" font-size="11" font-weight="700">✓ 今晚晴朗微风 · 适宜篝火</text>
        <rect x="132" y="81" width="142" height="18" rx="9" fill="#EAF7F2"/>
        <text x="142" y="93" fill="#0E7A5A" font-size="9.5" font-weight="700">湿度 42% · 17:45 日落</text>
      </svg>`;
    note.textContent = "主流均衡模型 ($2/M 档)：圆角排版干净规整，主动配齐了暖阳呼吸动画与湿度标签，满足 80% 日常业务组件开发。";
  } else {
    mount.innerHTML = `
      <svg viewBox="0 0 340 132" aria-label="高审美旗舰深度思考产出动态露营卡">
        <defs>
          <linearGradient id="campCardBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#132232"/>
            <stop offset="100%" stop-color="#1E3A4C"/>
          </linearGradient>
        </defs>
        <rect width="340" height="132" fill="#F8FAFC"/>
        <rect x="18" y="11" width="304" height="110" rx="16" fill="url(#campCardBg)"/>
        <!-- 呼吸闪烁星空与弯月 -->
        <circle cx="52" cy="32" r="1.8" fill="#FDE68A"><animate attributeName="opacity" values="0.3;1;0.3" dur="1.6s" repeatCount="indefinite"/></circle>
        <circle cx="96" cy="26" r="1.5" fill="#FFFFFF"><animate attributeName="opacity" values="1;0.2;1" dur="2.1s" repeatCount="indefinite"/></circle>
        <circle cx="138" cy="34" r="1.8" fill="#FDE68A"><animate attributeName="opacity" values="0.4;1;0.4" dur="1.4s" repeatCount="indefinite"/></circle>
        <circle cx="42" cy="40" r="9" fill="#FDE68A"/>
        <circle cx="46" cy="37" r="8" fill="#152637"/>
        <!-- 远山松林与发光暖帐篷 -->
        <path d="M18,98 Q68,70 116,96 Q152,80 176,102 L176,121 L18,121 Z" fill="#0E4D45"/>
        <polygon points="78,64 50,104 106,104" fill="#F59E0B"/>
        <polygon points="78,75 66,104 90,104" fill="#FEF3C7">
          <animate attributeName="opacity" values="0.82;1;0.82" dur="1.5s" repeatCount="indefinite"/>
        </polygon>
        <!-- 动态跳动篝火与升空火星粒子 -->
        <rect x="117" y="102" width="18" height="3.5" rx="1.5" fill="#92400E"/>
        <path d="M126,84 Q118,95 122,102 L130,102 Q134,95 126,84 Z" fill="#F97316">
          <animate attributeName="d" values="M126,84 Q118,95 122,102 L130,102 Q134,95 126,84 Z; M125,80 Q116,94 122,102 L130,102 Q136,94 125,80 Z; M126,84 Q118,95 122,102 L130,102 Q134,95 126,84 Z" dur="0.45s" repeatCount="indefinite"/>
        </path>
        <circle cx="126" cy="82" r="1.8" fill="#FDE68A">
          <animate attributeName="cy" values="84;62" dur="1.3s" repeatCount="indefinite"/>
          <animate attributeName="opacity" values="1;0" dur="1.3s" repeatCount="indefinite"/>
        </circle>
        <!-- 右侧高质感气象排版 -->
        <text x="176" y="42" fill="#FDE68A" font-size="9.5" font-weight="700">SAT · 观星指数 98%</text>
        <text x="176" y="68" fill="#FFFFFF" font-size="22" font-weight="800">16°C</text>
        <text x="234" y="66" fill="#A7F3D0" font-size="10.5" font-weight="700">山谷微风</text>
        <rect x="176" y="82" width="128" height="22" rx="8" fill="rgba(255,255,255,0.12)"/>
        <text x="185" y="96" fill="#E2E8F0" font-size="9.6" font-weight="600">🔥 篝火已燃 · 银河 21:30 升起</text>
      </svg>`;
    note.textContent = "高审美旗舰开启深度思考 (如 Claude Opus / GPT-6.2 Astra / Gemini 4)：不仅自动构思了星空弯月、暖光帐篷和跳动篝火火星粒子，连信息层级与情绪氛围都一步到位！";
  }
}

const ARENA_ROUNDS = [
  {
    q: "盲测 1/3：『金条切两刀分 3 段日结工资且不超发，如何覆盖连续 7 天？』",
    aTime: "0.7 s",
    aReply: "切成 3 等份，每天发 1 块，3 天发完。",
    bTime: "4.2 s",
    bReply: "切成 1/7、2/7、4/7 三段！利用二进制找零置换可精确覆盖连续 7 天日结。",
    reveal: "揭晓：α 是关闭思考的直出（忽略 7 天约束）；β 是开启 Medium 思考的 GPT-6.2 Sol ($2/$10，内部回溯识别出二进制找零，投 β 获胜！)。",
    winner: "B"
  },
  {
    q: "盲测 2/3：『提取工单 JSON：昨天买的显示器右侧闪绿线，申请换新』",
    aTime: "0.26 s",
    aReply: "{\"type\": \"硬件售后换货\", \"part\": \"屏幕面板\"}",
    bTime: "7.5 s",
    bReply: "{\"type\": \"硬件售后换货\", \"part\": \"屏幕面板\"}",
    reveal: "揭晓：结果一字不差！α 是 Qwen4 35B A3B ($0.024/M，仅 3B 激活参数秒回)；β 是开启 High 思考的 $40/M 顶配旗舰（白白暗想 5,000 词贵了上千倍！选 α 大胜）。",
    winner: "A"
  },
  {
    q: "盲测 3/3：『客服 Agent 跨部门委托独立的财务 Agent 异步做退款终审，用 MCP 还是 A2A？』",
    aTime: "1.7 s",
    aReply: "选 A2A 协议：财务侧是拥有独立记忆与模型的自主智能体，通过 Agent Card 异步派发 Task；查自家 SQL 表才用 MCP。",
    bTime: "1.0 s",
    bReply: "把财务智能体直接当成一个同步 MCP Tool 函数阻塞调用即可。",
    reveal: "揭晓：α 胜出！跨权限长耗时异步委派独立智能体，正是 A2A 与 MCP 的核心边界。",
    winner: "A"
  }
];

function renderArena() {
  const r = ARENA_ROUNDS[state.arenaIdx];
  const voted = state.arenaVoted;
  document.getElementById("arenaCard").innerHTML = `
    <div style="display:flex;justify-content:space-between;font-size:10.8px;color:var(--ink-3)">
      <span>盲选更优或更具性价比的一侧，即刻揭晓型号</span>
      <span class="tabular">${state.arenaIdx + 1}/${ARENA_ROUNDS.length}</span>
    </div>
    <div class="arena-prompt">${r.q}</div>
    <div class="arena-duel-grid">
      <div class="arena-side ${voted && r.winner === "A" ? "voted-win" : ""}">
        <div>
          <div class="arena-side-head"><span>匿名选手 α</span><span class="tabular">${r.aTime}</span></div>
          <p class="arena-reply" style="margin-top:4px;">${r.aReply}</p>
        </div>
        <button class="vote-btn" data-vote="A" type="button">${voted === "A" ? "✓ 已投 α" : "投 α 一票"}</button>
      </div>
      <div class="arena-side ${voted && r.winner === "B" ? "voted-win" : ""}">
        <div>
          <div class="arena-side-head"><span>匿名选手 β</span><span class="tabular">${r.bTime}</span></div>
          <p class="arena-reply" style="margin-top:4px;">${r.bReply}</p>
        </div>
        <button class="vote-btn" data-vote="B" type="button">${voted === "B" ? "✓ 已投 β" : "投 β 一票"}</button>
      </div>
    </div>
    <div class="arena-reveal ${voted ? "show" : ""}">${r.reveal}</div>
  `;
}
