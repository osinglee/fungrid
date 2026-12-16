"use strict";
/* 模块 09：造项目 · 像 AI 聊天一样聊需求
 * 结构：项目列表（像聊天记录列表） -> 点进去是一个对话页
 * 对话流程：说想法 -> AI 追问确认需求 -> 列出需求清单 -> 开始搭建并给出预览 -> 继续聊着改 -> 发布上线拿到二级域名
 * 后端对接：code.clawdrouter.com（Xmind Code），发布地址形如 https://p<10位>.code.clawdrouter.com
 */

const CLAWD_SUBDOMAIN_SUFFIX = ".code.clawdrouter.com";
const CLAWD_BASE32_CHARS = "abcdefghijklmnopqrstuvwxyz234567";
const PROJECTS_STORAGE_KEY = "fungrid_projects_v1";

function generateClawdSubdomainId() {
  let out = "p";
  for (let j = 0; j < 10; j++) out += CLAWD_BASE32_CHARS[Math.floor(Math.random() * 32)];
  return out;
}
function getClawdPublicUrl(projectId) {
  return `https://${projectId}${CLAWD_SUBDOMAIN_SUFFIX}`;
}

/* 预设：根据用户描述识别项目类型，决定需求清单与预览里的示例应用 */
const CLAWD_STARTER_PRESETS = {
  portal: {
    spec: ["页面：订单列表、新增预约", "功能：一键切换订单状态、按客户搜索", "数据：订单号、客户、状态，保存在云端"],
    files: ["src/App.tsx", "src/db/orders.ts", "api/status.ts"]
  },
  game2048: {
    spec: ["页面：游戏主界面、得分面板", "功能：滑动合并方块、重新开局", "数据：本机记住最高分"],
    files: ["src/Game2048.tsx", "src/grid.ts", "src/styles.css"]
  },
  camping: {
    spec: ["页面：清单、打包进度条", "功能：勾选完成、随时补充新条目", "数据：条目名称、是否完成"],
    files: ["src/Checklist.tsx", "src/store.ts", "src/styles.css"]
  },
  order: {
    spec: ["页面：菜单、点单汇总", "功能：每人选饮品、自动统计份数和金额", "数据：谁点了什么、多少钱"],
    files: ["src/Menu.tsx", "src/orderStore.ts", "src/Summary.tsx"]
  },
  quote: {
    spec: ["页面：功能模块勾选、报价汇总", "功能：自动算总价和工期", "数据：模块名、单价、天数"],
    files: ["src/Quote.tsx", "src/pricing.ts", "src/styles.css"]
  },
  custom: {
    spec: ["页面：首页列表、详情", "功能：新增、查看、标记完成", "数据：名称、状态、创建时间"],
    files: ["src/App.tsx", "src/components/Board.tsx", "src/store.ts"]
  }
};

const STARTER_IDEAS = [
  "班级期末评语批量生成器",
  "错题举一反三练习卡",
  "家长辅导作业启发卡",
  "打工人周报一键整理器",
  "期末考点复习闪卡",
  "部门下午茶拼单小工具"
];

const ROLE_STARTER_MAP = {
  teacher: ["班级期末评语批量生成器", "随堂分层出题小工具", "课堂随机点名与加分板", "家长会签到座位表"],
  family: ["家长辅导作业启发卡", "家庭体检单通俗解读器", "周末带娃慢游行程表", "孩子每日阅读打卡表"],
  office: ["打工人周报一键整理器", "部门下午茶拼单小工具", "办公表格公式速查器", "客户预约与订单看板"],
  student: ["错题举一反三练习卡", "期末考点复习闪卡", "读书报告提纲梳理器", "英语口语随身模拟考官"]
};

function detectClawdPresetFromText(txt) {
  const t = String(txt || "").toLowerCase();
  if (/2048|游戏|闯关|方块|跑酷/.test(t)) return "game2048";
  if (/点单|下午茶|奶茶|咖啡|外卖|拼单|点餐|订餐/.test(t)) return "order";
  if (/露营|清单|待办|打卡|todo|装备|购物/.test(t)) return "camping";
  if (/报价|计算|算账|账单|记账|费用|预算/.test(t)) return "quote";
  if (/订单|客户|门户|预约|后台/.test(t)) return "portal";
  return "custom";
}

function extractConciseProjectTitle(promptText) {
  const cleaned = String(promptText || "")
    .replace(/^(帮我|请|我想|我要|想)?\s*(做一个|做个|搭建一个|创建一个|开发一个|写个|做)?/, "")
    .split(/[，。！？,.!?\n]/)[0]
    .replace(/^(一个|个)/, "")
    .trim();
  if (!cleaned) return "未命名项目";
  return cleaned.length > 14 ? cleaned.slice(0, 14) : cleaned;
}

function makeRuntime(title) {
  return {
    orders: [
      { id: "ORD-108", name: "林女士 · 品牌视觉改版", status: "进行中" },
      { id: "ORD-109", name: "周先生 · 小程序联调", status: "待确认" },
      { id: "ORD-110", name: "陈店长 · 会员预约页", status: "已交付" }
    ],
    grid2048: [2, 4, 2, 8, 0, 4, 8, 16, 2, 0, 16, 32, 0, 2, 4, 64],
    score2048: 284,
    gears: [
      { text: "防风天幕与地钉", done: true },
      { text: "卡式炉 + 气罐 2 瓶", done: true },
      { text: "移动电源", done: false },
      { text: "折叠椅 x4", done: false }
    ],
    quoteModules: [
      { name: "小程序前端页面", price: 3200, days: 4, picked: true },
      { name: "后端接口与数据库", price: 2800, days: 3, picked: true },
      { name: "分享海报", price: 1200, days: 1, picked: false }
    ],
    menu: [
      { name: "美式咖啡", price: 18, count: 3 },
      { name: "生椰拿铁", price: 22, count: 2 },
      { name: "茉莉奶绿", price: 16, count: 1 },
      { name: "抹茶蛋糕", price: 26, count: 0 }
    ],
    customRecords: [
      { label: `${String(title).slice(0, 8)} 示例 A`, tag: "已完成", done: true },
      { label: `${String(title).slice(0, 8)} 示例 B`, tag: "进行中", done: false }
    ],
    searchKeyword: ""
  };
}

function nowTs() { return Date.now(); }
function fmtListTime(ts) {
  if (!ts) return "";
  const d = new Date(ts), n = new Date();
  if (d.toDateString() === n.toDateString()) return d.toTimeString().slice(0, 5);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

function createProject(idea) {
  const title = extractConciseProjectTitle(idea);
  const presetKey = detectClawdPresetFromText(idea);
  return {
    projectId: generateClawdSubdomainId(),
    title,
    presetKey,
    stage: "clarify", // clarify -> confirm -> built
    spec: CLAWD_STARTER_PRESETS[presetKey].spec.slice(),
    accentColor: "#0B5E42",
    version: 0,
    publishedVersion: 0,
    addons: { statsBar: false, searchFilter: false, shareBtn: false },
    messages: [],
    runtime: makeRuntime(title),
    updatedAt: nowTs()
  };
}

/* ================= 状态与持久化 ================= */
state.projects = [];
state.activeProjectId = "";
state.clawdChatOpen = false;
state.clawdTyping = false;

function getActiveProject() {
  return state.projects.find(p => p.projectId === state.activeProjectId) || null;
}

function syncDeployedApps() {
  state.deployedApps = state.projects
    .filter(p => p.publishedVersion > 0)
    .map(p => ({
      projectId: p.projectId,
      title: p.title,
      presetKey: p.presetKey,
      url: getClawdPublicUrl(p.projectId),
      version: p.publishedVersion,
      updatedAt: fmtListTime(p.updatedAt)
    }));
}

function saveProjects() {
  try { localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(state.projects)); } catch (_) {}
  syncDeployedApps();
  if (typeof persistVaultToStorage === "function") persistVaultToStorage();
}

function loadProjects() {
  try {
    const raw = localStorage.getItem(PROJECTS_STORAGE_KEY);
    if (raw) {
      const arr = JSON.parse(raw);
      if (Array.isArray(arr) && arr.length) { state.projects = arr; return; }
    }
  } catch (_) {}
  // 首次打开：放两个示例项目，一个已上线、一个还在聊需求
  const demo1 = createProject("客户预约与订单看板");
  demo1.projectId = "p8k4m2xva6q";
  demo1.stage = "built";
  demo1.version = 2;
  demo1.publishedVersion = 2;
  demo1.addons.statsBar = true;
  demo1.updatedAt = nowTs() - 3600 * 1000 * 26;
  demo1.messages = [
    { role: "user", text: "做一个客户预约与订单看板，能看订单、改状态、新增预约" },
    { role: "ai", text: "好的。我理解的需求如下，没问题我就开始做：", kind: "spec" },
    { role: "user", text: "可以，开始吧" },
    { role: "ai", text: "第一版做好了，你可以直接在下面点一点试试。", kind: "preview", ver: 1 },
    { role: "user", text: "顶部加一排统计数字" },
    { role: "ai", text: "加好了，顶部现在显示总单数、跟进中和已交付。", kind: "preview", ver: 2 },
    { role: "ai", text: "已发布上线，任何人打开这个地址就能用：", kind: "published", ver: 2 }
  ];
  const demo2 = createProject("露营装备打包清单");
  demo2.updatedAt = nowTs() - 3600 * 1000 * 2;
  demo2.messages = [
    { role: "user", text: "想做个露营装备打包清单，几个朋友一起勾" },
    { role: "ai", text: clarifyText(demo2.title) }
  ];
  state.projects = [demo2, demo1];
}

function clarifyText(title) {
  return `好的，想做「${title}」。开工前我先确认 3 件事，说得越具体做得越准：\n1. 主要给谁用？自己、团队还是客户？\n2. 最核心要做哪 2 到 3 件事？\n3. 数据要不要保存、多人共享？\n不想细聊，也可以直接点「按你的理解做」。`;
}

/* ================= 对话引擎 ================= */
function pushMsg(p, msg) {
  p.messages.push(msg);
  p.updatedAt = nowTs();
}

function aiReply(p, buildMsgs, delay) {
  state.clawdTyping = true;
  renderProjectChat();
  setTimeout(() => {
    state.clawdTyping = false;
    const list = typeof buildMsgs === "function" ? buildMsgs() : buildMsgs;
    list.forEach(m => pushMsg(p, m));
    saveProjects();
    renderProjectChat();
    renderProjectList();
  }, delay || 650);
}

function handleUserMessage(text) {
  const p = getActiveProject();
  const t = String(text || "").trim();
  if (!p || !t || state.clawdTyping) return;

  if (/^(发布|发布上线|上线|发布更新)/.test(t)) {
    pushMsg(p, { role: "user", text: t });
    renderProjectChat();
    publishProject(p);
    return;
  }

  // 免费额度拦截：当确认开工或继续改版且额度用尽时提示获取额度
  const willConsumeQuota = (p.stage === "confirm" && /开始|可以|没问题|好|行|做吧|ok/i.test(t)) || p.stage === "built";
  if (willConsumeQuota && typeof window.checkAndGateProjectQuota === "function" && !window.checkAndGateProjectQuota()) {
    return;
  }

  pushMsg(p, { role: "user", text: t });
  renderProjectChat();

  if (p.stage === "clarify") {
    const pureLen = t.replace(/[，。！？,.!?\s]/g, "").length;
    const isTooVague = !/按你的理解/.test(t) && (pureLen <= 4 || /^(做个表|做个工具|弄个页面|写个程序|随便做个|不知道)$/.test(t));
    if (isTooVague) {
      aiReply(p, [{
        role: "ai",
        kind: "vague",
        text: `「${t}」稍微有点宽泛，我怕猜错你的意思（本次追问不扣免费次数）。你想做下面哪一种？点一下我直接按它整理：`,
        options: [
          "给班级学生记作业与评语的表",
          "自己每天勾选待办与进度的清单",
          "多人一起点下午茶算总价的拼单表"
        ]
      }], 480);
      return;
    }
    if (!/按你的理解/.test(t)) {
      if (/登录|账号/.test(t)) p.spec.push("登录：微信一键登录");
      if (/团队|同事|朋友|多人|一起|共享|班级|家长/.test(t)) p.spec.push("多人：发微信群后大家打开链接就能用");
      if (/客户/.test(t)) p.spec.push("对外：打开链接即可查看，无需下载安装");
      if (!/登录|账号|团队|同事|朋友|多人|一起|共享|班级|家长|客户/.test(t)) p.spec.push("补充要求：" + t.slice(0, 24));
    }
    p.stage = "confirm";
    aiReply(p, [{ role: "ai", text: "明白了。我整理的小工具功能清单如下，确认没问题我就开始做：", kind: "spec" }]);
    return;
  }

  if (p.stage === "confirm") {
    if (/开始|可以|没问题|好|行|做吧|ok/i.test(t)) {
      buildProject(p);
    } else {
      p.spec.push("补充要求：" + t.slice(0, 24));
      aiReply(p, [{ role: "ai", text: "已加进清单，现在是这样：", kind: "spec" }]);
    }
    return;
  }

  // 已经做出来了：继续聊着改
  applyChange(p, t);
}

function buildProject(p, simulateFail) {
  const files = CLAWD_STARTER_PRESETS[p.presetKey].files;
  state.clawdTyping = true;
  renderProjectChat();
  setTimeout(() => {
    pushMsg(p, { role: "ai", text: "正在搭建小工具：", kind: "ops", ops: ["准备独立运行环境", ...files.map(f => "生成 " + f), simulateFail ? "连接预览沙箱超时" : "启动在线预览"] });
    renderProjectChat();
    setTimeout(() => {
      state.clawdTyping = false;
      if (simulateFail) {
        pushMsg(p, {
          role: "ai",
          kind: "error",
          text: "高峰期云端沙箱响应超时，小工具预览暂未生成。本次未扣除你的免费额度，点下方按钮即可重新生成。"
        });
        saveProjects();
        renderProjectChat();
        renderProjectList();
        return;
      }
      p.stage = "built";
      p.version = Math.max(1, p.version || 1);
      if (typeof window.consumeProjectQuota === "function") window.consumeProjectQuota();
      pushMsg(p, { role: "ai", text: "第一版做好了，下面可以直接点一点试用。想改哪里直接打字告诉我，满意了就点发布拿链接。", kind: "preview", ver: p.version });
      saveProjects();
      renderProjectChat();
      renderProjectList();
    }, 850);
  }, 450);
}

function applyChange(p, t) {
  let reply = "";
  if (/统计|数字|汇总/.test(t)) {
    p.addons.statsBar = true; reply = "加好了，顶部现在有一排统计数字，操作列表时会跟着变。";
  } else if (/搜索|筛选|查找/.test(t)) {
    p.addons.searchFilter = true; reply = "加好了，列表上方有一个搜索框，输入关键字就能筛选。";
  } else if (/分享|转发|海报/.test(t)) {
    p.addons.shareBtn = true; reply = "加好了，右上角多了一个「分享」按钮。";
  } else if (/橙/.test(t)) {
    p.accentColor = "#C85A1B"; reply = "主题色换成橙色了。";
  } else if (/蓝|青/.test(t)) {
    p.accentColor = "#0B7294"; reply = "主题色换成蓝色了。";
  } else if (/绿/.test(t)) {
    p.accentColor = "#0B5E42"; reply = "主题色换回绿色了。";
  } else {
    const label = t.slice(0, 16);
    if (p.presetKey === "portal") p.runtime.orders.unshift({ id: "ORD-" + (111 + p.version), name: label, status: "待确认" });
    else if (p.presetKey === "camping") p.runtime.gears.unshift({ text: label, done: false });
    else if (p.presetKey === "order") p.runtime.menu.push({ name: label.slice(0, 8), price: 20, count: 0 });
    else if (p.presetKey === "quote") p.runtime.quoteModules.push({ name: label, price: 1500, days: 2, picked: true });
    else p.runtime.customRecords.unshift({ label, tag: "新加", done: false });
    reply = `按你说的「${t.slice(0, 20)}」改好了。`;
  }
  aiReply(p, () => {
    p.version += 1;
    if (typeof window.consumeProjectQuota === "function") window.consumeProjectQuota();
    return [{ role: "ai", text: reply, kind: "preview", ver: p.version }];
  }, 800);
}

function publishProject(p) {
  if (p.stage !== "built") {
    aiReply(p, [{ role: "ai", text: "还没做出第一版，先把需求确认一下，我做好之后再发布。" }]);
    return;
  }
  if (state.loggedIn === false && typeof window.openWechatLoginSheet === "function") {
    window.openWechatLoginSheet(() => publishProject(p), "发布专属小工具链接需先绑定微信账号，方便你随时回来修改或下线。");
    return;
  }
  state.clawdTyping = true;
  renderProjectChat();
  setTimeout(() => {
    pushMsg(p, { role: "ai", text: "正在发布：", kind: "ops", ops: ["发布前检查", "签发 HTTPS 证书", `部署 v${p.version}`] });
    renderProjectChat();
    setTimeout(() => {
      state.clawdTyping = false;
      p.publishedVersion = p.version;
      pushMsg(p, { role: "ai", text: "已发布上线，任何人打开这个地址就能用：", kind: "published", ver: p.version });
      saveProjects();
      renderProjectChat();
      renderProjectList();
      if (typeof renderMeTab === "function") renderMeTab();
    }, 900);
  }, 400);
}

/* ================= 预览里的示例应用（可点按） ================= */
function buildInteractiveMiniAppHtml(sess, isFullscreen) {
  const col = sess.accentColor || "#0B5E42";
  const kw = (sess.runtime.searchKeyword || "").trim().toLowerCase();
  const topRight = sess.addons.shareBtn
    ? `<button class="mini-tag" data-clawd-share-app="${esc(sess.projectId)}" type="button" style="padding:2px 7px;font-size:10px;color:${col};border-color:${col};">分享</button>`
    : "";
  const searchHtml = sess.addons.searchFilter
    ? `<input type="text" id="${isFullscreen ? "clawdFullSearchInp" : "clawdMiniSearchInp"}" value="${esc(sess.runtime.searchKeyword)}" placeholder="搜索..." style="width:100%;padding:5px 8px;font-size:11px;border:1px solid var(--line-mid);border-radius:7px;background:#F8FAFC;margin-bottom:6px;" />`
    : "";
  let body = "";

  if (sess.presetKey === "portal") {
    const all = sess.runtime.orders;
    const orders = all.filter(o => !kw || o.name.toLowerCase().includes(kw));
    const done = all.filter(o => o.status === "已交付").length;
    const stats = sess.addons.statsBar ? `
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-bottom:7px;">
        ${[["总单数", all.length], ["跟进中", all.length - done], ["已交付", done]].map(s => `<div style="background:#F6F8FA;border-radius:7px;padding:5px 7px;"><span style="font-size:9.5px;color:var(--ink-3);display:block;">${s[0]}</span><strong style="font-size:13px;color:${col};">${s[1]}</strong></div>`).join("")}
      </div>` : "";
    body = `${stats}${searchHtml}
      <div style="display:flex;flex-direction:column;gap:4px;">
        ${orders.slice(0, isFullscreen ? 8 : 3).map(o => {
          const realIdx = all.indexOf(o);
          const isDone = o.status === "已交付";
          return `<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:6px 8px;border-radius:8px;background:#F8FAFC;">
            <span style="font-size:11px;color:var(--ink-1);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(o.name)}</span>
            <button type="button" data-clawd-cycle-order="${realIdx}" style="appearance:none;border:none;background:${isDone ? "#E7F5EE" : "#FDF1E7"};color:${isDone ? "#0B5E42" : "#C85A1B"};border-radius:99px;padding:2px 8px;font-size:10px;font-weight:650;cursor:pointer;flex-shrink:0;">${esc(o.status)}</button>
          </div>`;
        }).join("")}
      </div>
      <button type="button" data-clawd-add-order="1" style="appearance:none;border:none;background:${col};color:#FFF;border-radius:7px;padding:5px 9px;font-size:10.5px;font-weight:650;cursor:pointer;margin-top:6px;width:100%;">+ 新增预约</button>`;
  } else if (sess.presetKey === "game2048") {
    body = `
      <div style="display:flex;gap:10px;align-items:center;">
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:3px;background:#E2E8F0;padding:4px;border-radius:8px;width:140px;flex-shrink:0;">
          ${sess.runtime.grid2048.map(v => `<div style="height:24px;border-radius:4px;background:${v === 0 ? "#F8FAFC" : v <= 4 ? "#FEF3C7" : v <= 16 ? "#FDE68A" : "#A7F3D0"};display:grid;place-items:center;font-size:10px;font-weight:800;">${v || ""}</div>`).join("")}
        </div>
        <div style="flex:1;display:flex;flex-direction:column;gap:5px;">
          <div><span style="font-size:10px;color:var(--ink-3);">得分</span><strong style="display:block;font-size:16px;color:${col};">${sess.runtime.score2048}</strong></div>
          <button type="button" data-clawd-step-2048="merge" style="appearance:none;border:none;background:${col};color:#FFF;border-radius:7px;padding:6px;font-size:10.5px;font-weight:650;cursor:pointer;">滑动一下</button>
          <button type="button" data-clawd-step-2048="reset" style="appearance:none;border:1px solid var(--line-mid);background:#FFF;border-radius:7px;padding:4px;font-size:10px;cursor:pointer;">重新开局</button>
        </div>
      </div>`;
  } else if (sess.presetKey === "camping") {
    const all = sess.runtime.gears;
    const packed = all.filter(g => g.done).length;
    const pct = Math.round((packed / Math.max(1, all.length)) * 100);
    body = `${searchHtml}
      <div style="display:flex;justify-content:space-between;font-size:10.5px;margin-bottom:3px;"><span style="color:var(--ink-2);">完成 ${packed}/${all.length}</span><strong style="color:${col};">${pct}%</strong></div>
      <div style="height:5px;background:#E2E8F0;border-radius:99px;overflow:hidden;margin-bottom:6px;"><div style="height:100%;width:${pct}%;background:${col};"></div></div>
      <div style="display:flex;flex-direction:column;gap:4px;">
        ${all.map((g, i) => ({ g, i })).filter(x => !kw || x.g.text.toLowerCase().includes(kw)).slice(0, isFullscreen ? 10 : 4).map(({ g, i }) => `
          <button type="button" data-clawd-toggle-gear="${i}" style="appearance:none;text-align:left;border:none;background:#F8FAFC;border-radius:7px;padding:6px 8px;font-size:11px;cursor:pointer;color:${g.done ? col : "var(--ink-1)"};text-decoration:${g.done ? "line-through" : "none"};">${g.done ? "✓" : "○"} ${esc(g.text)}</button>`).join("")}
      </div>`;
  } else if (sess.presetKey === "order") {
    const menu = sess.runtime.menu || [];
    const cups = menu.reduce((s, m) => s + m.count, 0);
    const total = menu.reduce((s, m) => s + m.count * m.price, 0);
    body = `${searchHtml}
      <div style="display:flex;justify-content:space-between;align-items:flex-end;background:#F6F8FA;border-radius:8px;padding:7px 9px;margin-bottom:6px;">
        <div><span style="font-size:10px;color:var(--ink-3);display:block;">已点 ${cups} 份</span><strong style="font-size:15px;color:${col};">¥ ${total}</strong></div>
        <span style="font-size:10.5px;color:var(--ink-3);">今天 15:00 截单</span>
      </div>
      <div style="display:flex;flex-direction:column;gap:4px;">
        ${menu.map((m, i) => ({ m, i })).filter(x => !kw || x.m.name.toLowerCase().includes(kw)).map(({ m, i }) => `
          <div style="display:flex;justify-content:space-between;align-items:center;background:#F8FAFC;border-radius:7px;padding:5px 8px;font-size:11px;">
            <span style="color:var(--ink-1);">${esc(m.name)} <span style="color:var(--ink-3);">¥${m.price}</span></span>
            <span style="display:flex;align-items:center;gap:6px;">
              <strong style="min-width:14px;text-align:center;">${m.count}</strong>
              <button type="button" data-clawd-menu-add="${i}" style="appearance:none;border:none;background:${col};color:#FFF;width:22px;height:22px;border-radius:50%;font-size:13px;line-height:1;cursor:pointer;">+</button>
            </span>
          </div>`).join("")}
      </div>`;
  } else if (sess.presetKey === "quote") {
    const picked = sess.runtime.quoteModules.filter(m => m.picked);
    const fee = picked.reduce((s, m) => s + m.price, 0);
    const days = picked.reduce((s, m) => s + m.days, 0);
    body = `
      <div style="display:flex;justify-content:space-between;align-items:flex-end;background:#F6F8FA;border-radius:8px;padding:7px 9px;margin-bottom:6px;">
        <div><span style="font-size:10px;color:var(--ink-3);display:block;">总报价</span><strong style="font-size:15px;color:${col};">¥ ${fee.toLocaleString()}</strong></div>
        <span style="font-size:11px;color:var(--ink-2);">${days} 个工作日</span>
      </div>
      <div style="display:flex;flex-direction:column;gap:4px;">
        ${sess.runtime.quoteModules.map((m, i) => `
          <button type="button" data-clawd-toggle-quote="${i}" style="appearance:none;display:flex;justify-content:space-between;border:1px solid ${m.picked ? col : "var(--line)"};background:#FFF;border-radius:7px;padding:5px 8px;font-size:11px;cursor:pointer;">
            <span>${m.picked ? "✓" : "○"} ${esc(m.name)}</span><span style="color:${col};">¥${m.price}</span>
          </button>`).join("")}
      </div>`;
  } else {
    const all = sess.runtime.customRecords;
    body = `${searchHtml}
      <div style="display:flex;flex-direction:column;gap:4px;">
        ${all.map((r, i) => ({ r, i })).filter(x => !kw || x.r.label.toLowerCase().includes(kw)).map(({ r, i }) => `
          <button type="button" data-clawd-toggle-custom="${i}" style="appearance:none;display:flex;justify-content:space-between;border:none;background:#F8FAFC;border-radius:7px;padding:6px 8px;font-size:11px;cursor:pointer;">
            <span style="color:var(--ink-1);">${r.done ? "✓" : "○"} ${esc(r.label)}</span><span style="color:${col};font-size:10px;">${esc(r.tag)}</span>
          </button>`).join("")}
      </div>
      <button type="button" data-clawd-add-custom="1" style="appearance:none;border:none;background:${col};color:#FFF;border-radius:7px;padding:5px 9px;font-size:10.5px;font-weight:650;cursor:pointer;margin-top:6px;width:100%;">+ 新增</button>`;
  }

  return `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:7px;">
      <strong style="font-size:12px;color:var(--ink-1);">${esc(sess.title)}</strong>
      ${topRight}
    </div>
    ${body}
    <div class="ai-gen-watermark" style="margin-top:8px;">小工具界面与示例数据由 AI 生成，请核实后用于正式场景</div>`;
}

/* ================= 渲染：项目列表 ================= */
function renderProjectList() {
  const list = document.getElementById("pjList");
  const countEl = document.getElementById("pjCount");
  const hints = document.getElementById("pjStarterHints");
  if (hints) {
    const curRole = typeof window.getIntroRole === "function" ? window.getIntroRole() : "teacher";
    const ideas = ROLE_STARTER_MAP[curRole] || STARTER_IDEAS;
    hints.innerHTML = ideas.map(s => `<button class="pj-hint" type="button" data-pj-idea="${esc(s)}">${esc(s)}</button>`).join("");
  }
  if (!list) return;
  const sorted = state.projects.slice().sort((a, b) => b.updatedAt - a.updatedAt);
  if (countEl) countEl.textContent = sorted.length ? `${sorted.length} 个` : "0 个";
  if (!sorted.length) {
    list.innerHTML = `
      <div class="empty-state-card">
        <strong>还没有做过小工具</strong>
        <p>不用懂代码，点一下上方灵感词或直接用大白话说需求，10 秒就能做出你的第一个网页小工具。</p>
        <div class="empty-state-actions">
          <button class="me-mini-btn primary" type="button" data-pj-quick-start="班级期末评语批量生成器">试做：期末评语小工具</button>
          <button class="me-mini-btn" type="button" data-pj-quick-start="错题举一反三练习卡">试做：错题练习卡</button>
        </div>
      </div>`;
    return;
  }
  list.innerHTML = sorted.map(p => {
    const last = [...p.messages].reverse().find(m => m.text) || { text: "" };
    const lastText = last.kind === "published" ? "已发布上线" : last.kind === "preview" ? `预览 v${last.ver}` : last.text.split("\n")[0];
    const live = p.publishedVersion > 0;
    const status = live
      ? `<span class="pj-status live">已上线</span>`
      : p.stage === "built" ? `<span class="pj-status">待发布</span>` : `<span class="pj-status draft">聊需求中</span>`;
    return `
      <button class="pj-row" type="button" data-pj-open="${esc(p.projectId)}">
        <span class="pj-avatar" style="background:${p.accentColor};">${esc(p.title.slice(0, 1))}</span>
        <span class="pj-row-main">
          <span class="pj-row-top">
            <strong>${esc(p.title)}</strong>
            <span class="pj-time">${fmtListTime(p.updatedAt)}</span>
          </span>
          <span class="pj-row-bottom">
            <span class="pj-last">${p.remixedFrom ? `[${esc(p.remixedFrom)}] ` : ""}${last.role === "user" ? "我：" : ""}${esc(lastText)}</span>
            ${status}
          </span>
        </span>
      </button>`;
  }).join("");
}

/* ================= 渲染：对话页 ================= */
function renderMsgText(t) {
  return esc(t).replace(/\n/g, "<br/>");
}

function renderProjectChat() {
  const page = document.getElementById("pjChatPage");
  const p = getActiveProject();
  if (!page) return;
  page.classList.toggle("open", state.clawdChatOpen && !!p);
  if (!state.clawdChatOpen || !p) return;

  const live = p.publishedVersion > 0;
  document.getElementById("pjChatTitle").textContent = p.title;
  document.getElementById("pjChatStatus").textContent = live
    ? (p.version > p.publishedVersion ? `线上 v${p.publishedVersion} · 有改动未发布` : `已上线 v${p.publishedVersion}`)
    : p.stage === "built" ? `预览 v${p.version} · 未发布` : "聊需求中";
  const previewBtn = document.getElementById("pjChatPreviewBtn");
  if (previewBtn) previewBtn.style.visibility = p.stage === "built" ? "visible" : "hidden";

  const latestPreviewIdx = p.messages.map(m => m.kind).lastIndexOf("preview");
  const msgsHtml = p.messages.map((m, idx) => {
    if (m.role === "user") return `<div class="pj-msg user"><div class="pj-bubble">${renderMsgText(m.text)}</div></div>`;
    let extra = "";
    if (m.kind === "spec") {
      extra = `<div class="pj-spec">${p.spec.map(s => `<div class="pj-spec-item">${esc(s)}</div>`).join("")}</div>`;
    } else if (m.kind === "vague") {
      extra = `<div class="pj-vague-opts">${(m.options || []).map(opt => `<button type="button" class="pj-vague-btn" data-pj-chip="${esc(opt)}">${esc(opt)} ›</button>`).join("")}</div>`;
    } else if (m.kind === "error") {
      extra = `
        <div class="pj-error-box">
          <div class="pj-error-tag">异常未扣费 · 免费额度已保留</div>
          <div class="pj-error-actions">
            <button type="button" class="pj-retry-btn" data-pj-retry="${idx}">↻ 立即重新生成</button>
            <button type="button" class="pj-retry-ghost" data-pj-chip="按最简单页版本先做出来">简化需求再试</button>
          </div>
        </div>`;
    } else if (m.kind === "ops") {
      extra = `<div class="pj-ops">${(m.ops || []).map(o => `<span>${/超时/.test(o) ? "✕" : "✓"} ${esc(o)}</span>`).join("")}</div>`;
    } else if (m.kind === "preview") {
      extra = idx === latestPreviewIdx
        ? `<div class="pj-preview">
             <div class="pj-preview-bar"><span>预览 v${m.ver}</span><button type="button" data-clawd-open-full="${esc(p.projectId)}">全屏打开</button></div>
             <div class="pj-preview-body" id="clawdInlinePreviewBody">${buildInteractiveMiniAppHtml(p, false)}</div>
           </div>`
        : `<div class="pj-preview-old">预览 v${m.ver}（已被新版本替代）</div>`;
    } else if (m.kind === "published") {
      const url = getClawdPublicUrl(p.projectId);
      extra = `<div class="pj-published">
          <div class="pj-url">${esc(url)}</div>
          <div class="pj-pub-actions">
            <button type="button" data-clawd-open-full="${esc(p.projectId)}">打开</button>
            <button type="button" data-wx-copy-link="${esc(url)}">复制链接</button>
            <button type="button" data-clawd-share-app="${esc(p.projectId)}">发给微信好友</button>
          </div>
        </div>`;
    }
    return `<div class="pj-msg ai"><span class="pj-ai-avatar">格</span><div class="pj-ai-col"><div class="pj-bubble">${renderMsgText(m.text)}</div>${extra}</div></div>`;
  }).join("");

  const typing = state.clawdTyping
    ? `<div class="pj-msg ai"><span class="pj-ai-avatar">格</span><div class="pj-bubble pj-typing"><i></i><i></i><i></i></div></div>`
    : "";

  const scroller = document.getElementById("pjChatMessages");
  scroller.innerHTML = msgsHtml + typing;
  scroller.scrollTop = scroller.scrollHeight;

  let chips = [];
  if (p.stage === "clarify") chips = ["按你的理解做", "给团队几个人一起用", "需要微信登录"];
  else if (p.stage === "confirm") chips = ["可以，开始做吧", "再加一个功能"];
  else {
    chips = ["顶部加统计数字", "加一个搜索框", "主题换成橙色"];
    if (!live) chips.unshift("发布上线");
    else if (p.version > p.publishedVersion) chips.unshift(`发布更新 v${p.version}`);
  }
  document.getElementById("pjChatChips").innerHTML = chips.map(c => `<button type="button" class="pj-chip ${/^发布/.test(c) ? "primary" : ""}" data-pj-chip="${esc(c)}">${esc(c)}</button>`).join("");
}

function openProjectChat(projectId) {
  state.activeProjectId = projectId;
  state.clawdChatOpen = true;
  state.clawdSession = getActiveProject();
  const wxTitle = document.getElementById("wxNavTitle");
  if (wxTitle) wxTitle.textContent = "造项目";
  renderProjectChat();
  setTimeout(() => { const inp = document.getElementById("pjChatInput"); if (inp) inp.focus(); }, 280);
}

function closeProjectChat() {
  if (!state.clawdChatOpen) return;
  state.clawdChatOpen = false;
  renderProjectChat();
  renderProjectList();
}

function startProjectFromIdea(idea) {
  const t = String(idea || "").trim();
  if (!t) { showToast("先说一句你想做什么"); return; }
  const p = createProject(t);
  state.projects.unshift(p);
  pushMsg(p, { role: "user", text: t });
  saveProjects();
  openProjectChat(p.projectId);
  renderProjectList();
  aiReply(p, [{ role: "ai", text: clarifyText(p.title) }]);
}

/* 兼容旧调用：其他页面跳过来时进入造项目；带了项目名就直接开一个新对话 */
function jumpToClawdProjectLab(prefillTitle) {
  switchTab("playbook");
  if (typeof switchPlaybookSubView === "function") switchPlaybookSubView("clawd");
  if (prefillTitle) startProjectFromIdea("做一个" + prefillTitle);
}
function renderClawdWorkbench() { renderProjectList(); }

/* ================= 「我的」里的已上线项目 ================= */
function renderMeDeployedApps() {
  const box = document.getElementById("meDeployedAppsBox");
  if (!box) return;
  const lives = state.projects.filter(p => p.publishedVersion > 0);
  if (!lives.length) {
    box.innerHTML = `<div style="font-size:11.5px;color:var(--ink-3);display:flex;justify-content:space-between;align-items:center;gap:8px;"><span>还没有上线的项目</span><button class="mini-tag active" data-jump-clawd-lab="1" type="button">去造项目</button></div>`;
    return;
  }
  box.innerHTML = lives.map(p => {
    const url = getClawdPublicUrl(p.projectId);
    return `
      <div class="me-app-row">
        <span class="pj-avatar" style="background:${p.accentColor};">${esc(p.title.slice(0, 1))}</span>
        <div style="min-width:0;flex:1;">
          <strong style="font-size:12.5px;display:block;">${esc(p.title)}</strong>
          <span style="font-family:var(--font-mono);font-size:10px;color:var(--ink-3);display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(url.replace("https://", ""))}</span>
        </div>
        <button class="me-mini-btn" data-pj-open="${esc(p.projectId)}" type="button">继续聊</button>
        <button class="me-mini-btn primary" data-clawd-open-full="${esc(p.projectId)}" type="button">打开</button>
      </div>`;
  }).join("");
}

/* ================= 全屏预览（模拟小程序 web-view 打开二级域名） ================= */
function openClawdSubdomainWebview(projectId) {
  const p = state.projects.find(x => x.projectId === projectId);
  if (!p) return;
  state.activeProjectId = projectId;
  state.clawdSession = p;
  const live = p.publishedVersion > 0;
  const url = live ? getClawdPublicUrl(p.projectId) : `预览环境 v${p.version}（未发布）`;
  state.labOpen = true;
  state.labType = "clawd_preview";
  document.getElementById("labOverlayTitle").textContent = p.title;
  document.getElementById("labOverlayBadge").textContent = live ? "已上线" : "预览";
  const render = () => {
    document.getElementById("labOverlayBody").innerHTML = `
      <div style="font-family:var(--font-mono);font-size:10.5px;color:var(--ink-3);padding:2px 2px 8px;word-break:break-all;">${esc(url)}</div>
      <div class="card" style="padding:12px;">${buildInteractiveMiniAppHtml(p, true)}</div>
      ${live ? `<button class="btn-block" type="button" data-clawd-share-app="${esc(p.projectId)}">发给微信好友</button>` : ""}`;
  };
  openClawdSubdomainWebview._rerender = render;
  render();
  const overlay = document.getElementById("labOverlay");
  overlay.classList.add("open");
  overlay.setAttribute("aria-hidden", "false");
  if (typeof updateSideStatus === "function") updateSideStatus();
}

function openClawdWechatShareSheet(projectId) {
  const p = state.projects.find(x => x.projectId === projectId);
  if (!p) return;
  const url = getClawdPublicUrl(p.projectId);
  openSheet(`
    <h3 style="font-size:15px;">发给微信好友</h3>
    <div style="background:#EDEDED;border-radius:12px;padding:12px;margin:10px 0;">
      <div class="wx-chat-bubble" style="margin:0 auto;">
        <div style="font-size:10px;color:#64748B;margin-bottom:5px;">小方格 AI</div>
        <strong style="font-size:12.5px;display:block;margin-bottom:6px;">我用几句话做了个「${esc(p.title)}」，点开就能用</strong>
        <div style="font-family:var(--font-mono);font-size:10px;color:#0B5E42;word-break:break-all;">${esc(url)}</div>
      </div>
    </div>
    <button class="btn-block" id="copyClawdShareCardBtn" data-share-url="${esc(url)}" data-share-name="${esc(p.title)}" type="button" style="background:#07C160;">复制分享文案</button>
  `);
}

function openClawdApiArchitectureSheet() {
  openSheet(`
    <h3 style="font-size:15px;">小程序与 code.clawdrouter.com 的对接方式</h3>
    <div style="display:flex;flex-direction:column;gap:6px;font-size:11.5px;color:var(--ink-2);line-height:1.5;margin-top:8px;">
      <div class="detail-block" style="margin-top:0;"><b>1. 登录</b>：<code>POST /api/miniapp/auth</code>，用 <code>wx.login</code> 的 code 换平台账号，用户不用再注册邮箱。</div>
      <div class="detail-block" style="margin-top:0;"><b>2. 聊需求和改代码</b>：<code>POST /api/miniapp/projects/:id/chat</code>，把对话发给平台的智能体，流式返回回复和预览地址。</div>
      <div class="detail-block" style="margin-top:0;"><b>3. 发布</b>：<code>POST /api/miniapp/projects/:id/publish</code>，返回 <code>https://p&lt;10位&gt;.code.clawdrouter.com</code>。</div>
      <div class="detail-block" style="margin-top:0;"><b>4. 打开</b>：小程序后台把 <code>*.code.clawdrouter.com</code> 加进业务域名后，可用 <code>web-view</code> 直接打开。</div>
    </div>
  `);
}

/* ================= 事件 ================= */
document.addEventListener("click", e => {
  if (e.target.closest("[data-jump-clawd-lab]")) { jumpToClawdProjectLab(""); return; }
  if (e.target.id === "launchRealProjectFromPlaybookBtn") {
    const titles = { app: "个人记账小程序", web: "AI 修图收款网站", bot: "24 小时自动客服" };
    jumpToClawdProjectLab(state.customProjName || titles[state.pbProj] || "我的应用");
    return;
  }
  if (e.target.closest("#sideClawdArchBtn")) { openClawdApiArchitectureSheet(); return; }

  const ideaBtn = e.target.closest("[data-pj-idea]");
  if (ideaBtn) {
    const inp = document.getElementById("pjStarterInput");
    if (inp) { inp.value = "做一个" + ideaBtn.dataset.pjIdea; inp.focus(); }
    return;
  }
  const quickStartBtn = e.target.closest("[data-pj-quick-start]");
  if (quickStartBtn) {
    startProjectFromIdea("做一个" + quickStartBtn.dataset.pjQuickStart);
    return;
  }
  const retryBtn = e.target.closest("[data-pj-retry]");
  if (retryBtn) {
    const curProj = getActiveProject();
    if (curProj && !state.clawdTyping) {
      const errIdx = Number(retryBtn.dataset.pjRetry);
      if (!Number.isNaN(errIdx) && curProj.messages[errIdx]) {
        curProj.messages[errIdx].text = "已收到重试指令，正在为你重新分配空闲沙箱...";
        curProj.messages[errIdx].kind = "text";
      }
      buildProject(curProj, false);
    }
    return;
  }
  const openBtn = e.target.closest("[data-pj-open]");
  if (openBtn) {
    if (state.activeTab !== "playbook") { switchTab("playbook"); if (typeof switchPlaybookSubView === "function") switchPlaybookSubView("clawd"); }
    openProjectChat(openBtn.dataset.pjOpen);
    return;
  }
  if (e.target.closest("#pjChatBackBtn")) { closeProjectChat(); return; }
  if (e.target.closest("#pjChatPreviewBtn")) { const p = getActiveProject(); if (p) openClawdSubdomainWebview(p.projectId); return; }
  const chip = e.target.closest("[data-pj-chip]");
  if (chip) { handleUserMessage(chip.dataset.pjChip); return; }
  const tipBtn = e.target.closest("[data-pj-tip]");
  if (tipBtn) { switchPlaybookSubView(tipBtn.dataset.pjTip); document.getElementById("view-playbook").scrollTop = 0; return; }
  if (e.target.closest("[data-pj-back]")) { switchPlaybookSubView("clawd"); return; }

  const openFullBtn = e.target.closest("[data-clawd-open-full]");
  if (openFullBtn) { openClawdSubdomainWebview(openFullBtn.dataset.clawdOpenFull); return; }
  const shareBtn = e.target.closest("[data-clawd-share-app]");
  if (shareBtn) { openClawdWechatShareSheet(shareBtn.dataset.clawdShareApp); return; }
  if (e.target.id === "copyClawdShareCardBtn") {
    const url = e.target.getAttribute("data-share-url") || "";
    const name = e.target.getAttribute("data-share-name") || "";
    const text = `我用小方格 AI 做了个「${name}」，点开就能用：${url}`;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).catch(() => {});
    closeSheet();
    showToast("已复制，去微信粘贴发送");
    return;
  }

  // 预览应用里的点按交互
  const p = state.clawdSession;
  if (!p || !p.runtime) return;
  const rerender = () => {
    const inline = document.getElementById("clawdInlinePreviewBody");
    if (inline) inline.innerHTML = buildInteractiveMiniAppHtml(p, false);
    if (state.labOpen && openClawdSubdomainWebview._rerender && ["已上线", "预览"].includes(document.getElementById("labOverlayBadge").textContent)) openClawdSubdomainWebview._rerender();
    saveProjects();
  };
  const cyc = e.target.closest("[data-clawd-cycle-order]");
  if (cyc) {
    const o = p.runtime.orders[Number(cyc.dataset.clawdCycleOrder)];
    if (o) { o.status = { "待确认": "进行中", "进行中": "已交付", "已交付": "待确认" }[o.status] || "待确认"; rerender(); }
    return;
  }
  if (e.target.closest("[data-clawd-add-order]")) {
    p.runtime.orders.unshift({ id: "ORD-" + (108 + p.runtime.orders.length), name: "新预约 #" + (p.runtime.orders.length + 1), status: "待确认" });
    rerender(); return;
  }
  const st = e.target.closest("[data-clawd-step-2048]");
  if (st) {
    if (st.dataset.clawdStep2048 === "reset") { p.runtime.grid2048 = [2, 0, 2, 4, 0, 4, 0, 8, 2, 0, 0, 0, 0, 2, 0, 4]; p.runtime.score2048 = 0; }
    else { p.runtime.grid2048 = p.runtime.grid2048.map(v => (v > 0 && Math.random() > 0.45 ? v * 2 : (v === 0 && Math.random() > 0.65 ? 2 : v))); p.runtime.score2048 += 48; }
    rerender(); return;
  }
  const gear = e.target.closest("[data-clawd-toggle-gear]");
  if (gear) { const g = p.runtime.gears[Number(gear.dataset.clawdToggleGear)]; if (g) { g.done = !g.done; rerender(); } return; }
  const madd = e.target.closest("[data-clawd-menu-add]");
  if (madd && p.runtime.menu) { const m = p.runtime.menu[Number(madd.dataset.clawdMenuAdd)]; if (m) { m.count += 1; rerender(); } return; }
  const q = e.target.closest("[data-clawd-toggle-quote]");
  if (q) { const m = p.runtime.quoteModules[Number(q.dataset.clawdToggleQuote)]; if (m) { m.picked = !m.picked; rerender(); } return; }
  const c = e.target.closest("[data-clawd-toggle-custom]");
  if (c) { const r = p.runtime.customRecords[Number(c.dataset.clawdToggleCustom)]; if (r) { r.done = !r.done; r.tag = r.done ? "已完成" : "进行中"; rerender(); } return; }
  if (e.target.closest("[data-clawd-add-custom]")) {
    p.runtime.customRecords.unshift({ label: "新条目 #" + (p.runtime.customRecords.length + 1), tag: "刚加", done: false });
    rerender(); return;
  }
});

document.addEventListener("submit", e => {
  if (e.target.id === "pjStarterForm") {
    e.preventDefault();
    const inp = document.getElementById("pjStarterInput");
    const v = inp.value;
    inp.value = "";
    startProjectFromIdea(v);
  }
  if (e.target.id === "pjChatForm") {
    e.preventDefault();
    const inp = document.getElementById("pjChatInput");
    const v = inp.value;
    inp.value = "";
    handleUserMessage(v);
  }
});

document.addEventListener("keydown", e => {
  if (e.target && e.target.id === "pjStarterInput" && e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    document.getElementById("pjStarterForm").requestSubmit();
  }
});

document.addEventListener("input", e => {
  if (e.target.id !== "clawdMiniSearchInp" && e.target.id !== "clawdFullSearchInp") return;
  const p = state.clawdSession;
  if (!p) return;
  p.runtime.searchKeyword = e.target.value;
  const id = e.target.id;
  const pos = e.target.selectionStart;
  if (id === "clawdMiniSearchInp") {
    const inline = document.getElementById("clawdInlinePreviewBody");
    if (inline) inline.innerHTML = buildInteractiveMiniAppHtml(p, false);
  } else if (openClawdSubdomainWebview._rerender) {
    openClawdSubdomainWebview._rerender();
  }
  const next = document.getElementById(id);
  if (next) { next.focus(); next.setSelectionRange(pos, pos); }
});

/* 离开「造项目」时收起对话页 */
const _switchTabBeforeChat = switchTab;
switchTab = function (tabId) {
  if (tabId !== "playbook") closeProjectChat();
  return _switchTabBeforeChat(tabId);
};

(function initProjects() {
  loadProjects();
  syncDeployedApps();
  renderProjectList();
  if (typeof renderMeTab === "function") renderMeTab();
})();
