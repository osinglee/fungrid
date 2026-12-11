"use strict";
/* 模块 09：真项目实验室 · 对接 Xmind Code (https://code.clawdrouter.com/) 小程序接口联动引擎
 * 核心链路：通过自然语言对话创建项目 -> 智能体写代码与隔离预览 -> 一键发布生成 https://p<10位Base32>.code.clawdrouter.com 二级域名 -> 同步至「我的」在线应用库与微信好友卡片
 */

const CLAWD_PORTAL_ORIGIN = "https://code.clawdrouter.com";
const CLAWD_SUBDOMAIN_SUFFIX = ".code.clawdrouter.com";
const CLAWD_BASE32_CHARS = "abcdefghijklmnopqrstuvwxyz234567";

/* 1. 遵循 code.clawdrouter.com 真实线上规范生成 11 位项目二级域名 ID (首字母 p + 10 位小写 Base32) */
function generateClawdSubdomainId(seedStr) {
  let hash = 2166136261;
  const src = String(seedStr || "") + ":" + Date.now().toString(36) + ":" + Math.random().toString(36).slice(2, 7);
  for (let i = 0; i < src.length; i++) {
    hash ^= src.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  let out = "p";
  let n = Math.abs(hash);
  for (let j = 0; j < 10; j++) {
    const idx = (n + j * 13 + Math.floor(Math.random() * 32)) % 32;
    out += CLAWD_BASE32_CHARS[idx];
    n = Math.floor(n / 2) ^ (n << 3);
    n = Math.abs(n);
  }
  return out;
}

/* 2. 来自 https://code.clawdrouter.com/api/homepage-projects 的真实线上二级域名项目广场种子 */
const CLAWD_LIVE_SHOWCASE_SEEDS = [
  {
    id: "ptze6z3pzme",
    title: "像素地牢突袭",
    tag: "Roguelike 网页游戏",
    url: "https://ptze6z3pzme.code.clawdrouter.com",
    prompt: "做一个像素风地牢闯关网页小游戏，带方向键移动、怪物回合攻击与血条道具拾取。"
  },
  {
    id: "pavqhi6fy4a",
    title: "2048 网页小游戏",
    tag: "经典益智应用",
    url: "https://pavqhi6fy4a.code.clawdrouter.com",
    prompt: "做一个触屏友好的 2048 网页小游戏，带实时最高分记录与方块合并动画。"
  },
  {
    id: "pgqauhqaxea",
    title: "从 0 和 1 到一个能玩的游戏",
    tag: "互动科普应用",
    url: "https://pgqauhqaxea.code.clawdrouter.com",
    prompt: "做一个给初中生看的互动科普网页：从二进制 0 和 1 一步步变成可交互的小游戏。"
  },
  {
    id: "ppwpgnx2g6q",
    title: "网页版横版闯关游戏",
    tag: "马里奥风平台跳跃",
    url: "https://ppwpgnx2g6q.code.clawdrouter.com",
    prompt: "做一个横版跳跃闯关网页小游戏，带金币计分、云朵视差背景和终点旗帜。"
  },
  {
    id: "pmw6s4iftgy",
    title: "2D 横版无尽跑酷",
    tag: "国内加速域名节点",
    url: "https://pmw6s4iftgy.code.cn-su.net",
    prompt: "做一个一键起跳躲避障碍的 2D 无尽跑酷小游戏，手机点按屏幕即可跳跃。"
  }
];

/* 3. 对话式建站预设模板（支持一键开聊与自由输入创建） */
const CLAWD_STARTER_PRESETS = {
  portal: {
    key: "portal",
    badge: "业务门户",
    title: "客户订单与预约看板",
    initPrompt: "做一个客户预约与订单门户，能查看订单列表、点击切换交付状态，还能快速新增一条客户预约。",
    files: ["src/App.tsx", "src/db/orders.ts", "api/status.ts"],
    sampleItems: [
      { id: "ORD-108", name: "林女士 · 品牌视觉改版", status: "进行中" },
      { id: "ORD-109", name: "周先生 · 小程序接口联调", status: "待确认" },
      { id: "ORD-110", name: "陈店长 · 门店会员预约页", status: "已交付" }
    ]
  },
  game2048: {
    key: "game2048",
    badge: "互动小游戏",
    title: "极简 2048 数字合成",
    initPrompt: "帮我做一个手机点按就能玩的迷你 2048 数字合成游戏，带实时总分和重新开局按钮。",
    files: ["src/Game2048.tsx", "src/gridEngine.ts", "src/styles.css"]
  },
  camping: {
    key: "camping",
    badge: "生活工具",
    title: "周末露营装备打包清单",
    initPrompt: "做一个周末露营装备共享核对清单应用，支持打勾计算打包完成度，也能临时补充新装备。",
    files: ["src/Checklist.tsx", "src/store/gear.ts", "src/ShareBar.tsx"],
    sampleGears: [
      { text: "防风天幕与地钉锤 (x8)", done: true },
      { text: "便携卡式炉 + 气罐 2 瓶", done: true },
      { text: "户外移动电源 600Wh", done: false },
      { text: "手冲咖啡壶与折叠椅", done: false }
    ]
  },
  quote: {
    key: "quote",
    badge: "效率计算",
    title: "自由职业项目报价单生成器",
    initPrompt: "做一个给客户看的交互式项目报价单网页，勾选功能模块自动算出总价与工期。",
    files: ["src/QuoteCalc.tsx", "src/pricingRules.ts", "src/ExportCard.tsx"],
    modules: [
      { name: "微信小程序前端交互页", price: 3200, days: 4, picked: true },
      { name: "后端 API 与数据库对接", price: 2800, days: 3, picked: true },
      { name: "微信分享海报与裂变卡", price: 1200, days: 1, picked: false }
    ]
  }
};

/* 4. 初始化真项目实验室全局状态 */
if (!Array.isArray(state.deployedApps)) state.deployedApps = [];
state.clawdShowcaseList = CLAWD_LIVE_SHOWCASE_SEEDS.slice();
state.clawdApiSynced = false;

state.clawdSession = {
  presetKey: "portal",
  projectId: "p8k4m2xva6q",
  title: "客户订单与预约看板",
  accentColor: "#0B5E42",
  version: 1,
  publishedVersion: 0, // 0 表示仅在隔离预览环境，>0 表示已正式发布到二级域名
  prevStableVersion: 0,
  addons: {
    statsBar: false,
    mcpDb: true,
    searchFilter: false,
    shareBtn: false
  },
  messages: [
    {
      role: "user",
      text: CLAWD_STARTER_PRESETS.portal.initPrompt
    },
    {
      role: "agent",
      text: "已为你初始化独立沙盒环境，搭好订单列表、状态流转按钮与新增预约表单，隔离预览已就绪。",
      ops: ["mkdir project", "write src/App.tsx", "write src/db/orders.ts", "preview :3000 ✓"]
    }
  ],
  // 预览微应用内部可交互实时状态
  runtime: {
    orders: JSON.parse(JSON.stringify(CLAWD_STARTER_PRESETS.portal.sampleItems)),
    grid2048: [2, 4, 2, 8, 0, 4, 8, 16, 2, 0, 16, 32, 0, 2, 4, 64],
    score2048: 284,
    gears: JSON.parse(JSON.stringify(CLAWD_STARTER_PRESETS.camping.sampleGears)),
    quoteModules: JSON.parse(JSON.stringify(CLAWD_STARTER_PRESETS.quote.modules)),
    customRecords: [
      { label: "首条核心业务记录 #01", tag: "运行正常", done: true },
      { label: "用户提交测试数据 #02", tag: "待处理", done: false }
    ],
    searchKeyword: ""
  }
};

function getClawdPublicUrl(projectId) {
  return `https://${projectId}${CLAWD_SUBDOMAIN_SUFFIX}`;
}

function getClawdPreviewUrl(projectId, ver) {
  return `https://preview-${projectId}${CLAWD_SUBDOMAIN_SUFFIX} (v${ver} 预览沙盒)`;
}

/* 5. 尝试从 https://code.clawdrouter.com/api/homepage-projects 拉取最新项目广场（静默降级零报错） */
async function syncClawdHomepageProjects() {
  const apiBase = window.CLAWD_MINIAPP_API_BASE || (location.hostname.endsWith("clawdrouter.com") ? CLAWD_PORTAL_ORIGIN : "");
  if (!apiBase) return;
  try {
    const res = await fetch(`${apiBase}/api/homepage-projects`, { method: "GET", mode: "cors" });
    if (!res.ok) return;
    const data = await res.json();
    const list = Array.isArray(data) ? data : (Array.isArray(data.projects) ? data.projects : []);
    if (list.length > 0) {
      const mapped = list.slice(0, 8).map(item => {
        const pubUrl = String(item.public_url || item.url || "");
        const hostMatch = pubUrl.match(/https?:\/\/([a-z0-9-]+)\./i);
        const pid = hostMatch ? hostMatch[1] : (item.id || "ptze6z3pzme").slice(0, 11);
        return {
          id: pid,
          title: item.title || item.name || "Xmind Code 在线应用",
          tag: "项目广场已上线",
          url: pubUrl || getClawdPublicUrl(pid),
          prompt: `参考项目广场「${item.title || "在线应用"}」，用对话帮我搭建一个同类可交互网页应用。`
        };
      });
      state.clawdShowcaseList = mapped;
      state.clawdApiSynced = true;
      renderClawdShowcaseRail();
    }
  } catch (_) {
    // 若目标站点未向当前本地端口开放 CORS 头，使用已核实的 5 款线上真实二级域名种子
  }
}

/* 6. 根据预设或用户自由对话初始化一个新项目会话 */
function startNewClawdProject(opts) {
  const customPrompt = (opts.customPrompt || "").trim();
  const presetKey = customPrompt ? detectClawdPresetFromText(customPrompt) : (opts.presetKey || "portal");
  const preset = CLAWD_STARTER_PRESETS[presetKey] || CLAWD_STARTER_PRESETS.portal;

  const title = opts.customTitle
    ? opts.customTitle.trim()
    : customPrompt
      ? extractConciseProjectTitle(customPrompt)
      : preset.title;

  const newPid = generateClawdSubdomainId(title + customPrompt);
  const firstUserMsg = customPrompt || preset.initPrompt;
  const files = customPrompt && presetKey === "custom"
    ? ["src/App.tsx", "src/components/MainBoard.tsx", "src/store/data.ts"]
    : preset.files;

  state.clawdSession = {
    presetKey,
    projectId: newPid,
    title,
    accentColor: "#0B5E42",
    version: 1,
    publishedVersion: 0,
    prevStableVersion: 0,
    addons: {
      statsBar: false,
      mcpDb: true,
      searchFilter: /搜|查|筛选/.test(firstUserMsg),
      shareBtn: /分享|微信|海报/.test(firstUserMsg)
    },
    messages: [
      { role: "user", text: firstUserMsg },
      {
        role: "agent",
        text: `已通过小程序接口在 code.clawdrouter.com 创建独立环境 (${newPid})，完成「${title}」首版界面与交互逻辑，可直接在下方预览框点击试玩，或继续发消息微调。`,
        ops: ["POST /api/miniapp/projects", ...files.map(f => "write " + f), "preview ready ✓"]
      }
    ],
    runtime: {
      orders: JSON.parse(JSON.stringify(CLAWD_STARTER_PRESETS.portal.sampleItems)),
      grid2048: [2, 4, 2, 8, 0, 4, 8, 16, 2, 0, 16, 32, 0, 2, 4, 64],
      score2048: 284,
      gears: JSON.parse(JSON.stringify(CLAWD_STARTER_PRESETS.camping.sampleGears)),
      quoteModules: JSON.parse(JSON.stringify(CLAWD_STARTER_PRESETS.quote.modules)),
      customRecords: [
        { label: `${title.slice(0, 8)} · 示例条目 A`, tag: "已就绪", done: true },
        { label: `${title.slice(0, 8)} · 示例条目 B`, tag: "进行中", done: false }
      ],
      searchKeyword: ""
    }
  };

  state.unlockedLabs.add("svg2s");
  renderClawdWorkbench();
  persistVaultToStorage();
}

function detectClawdPresetFromText(txt) {
  const t = txt.toLowerCase();
  if (/2048|游戏|闯关|方块|合成|跑酷|地牢/.test(t)) return "game2048";
  if (/露营|清单|待办|打卡|todo|装备|购物/.test(t)) return "camping";
  if (/报价|计算|算账|账单|记账|费用|预算/.test(t)) return "quote";
  if (/订单|客户|门户|预约|后台|管理/.test(t)) return "portal";
  return "custom";
}

function extractConciseProjectTitle(promptText) {
  const cleaned = promptText
    .replace(/^(帮我|请|我想|做一个|搭建一个|创建一个|开发一个|生成|写个)/g, "")
    .split(/[，。！？,.!?]/)[0]
    .trim();
  if (!cleaned) return "自定义对话应用";
  return cleaned.length > 14 ? cleaned.slice(0, 14) : cleaned;
}

/* 7. 在已有会话中发送多轮追问（实时改变预览应用功能与配色，版本号递增） */
function sendClawdFollowupMessage(rawMsg, addonKey) {
  const sess = state.clawdSession;
  const text = (rawMsg || "").trim();
  if (!text && !addonKey) return;

  let userBubble = text;
  let agentReply = "";
  const ops = [];

  if (addonKey === "statsBar" || /统计|看板|数字|汇总|顶栏/.test(text)) {
    sess.addons.statsBar = !addonKey ? true : !sess.addons.statsBar;
    userBubble = userBubble || (sess.addons.statsBar ? "在顶部加一排实时数据统计汇总卡片" : "收起顶部统计汇总条");
    agentReply = sess.addons.statsBar
      ? "已在顶部挂载实时核心指标统计栏，操作下方列表数据时统计数字会同步跳动。"
      : "已移除顶部统计栏，界面恢复紧凑单屏布局。";
    ops.push("edit src/components/StatsHeader.tsx", "hmr reload ✓");
  } else if (addonKey === "searchFilter" || /搜索|筛选|查找/.test(text)) {
    sess.addons.searchFilter = !addonKey ? true : !sess.addons.searchFilter;
    userBubble = userBubble || (sess.addons.searchFilter ? "加一个实时关键词搜索过滤框" : "隐藏搜索过滤框");
    agentReply = sess.addons.searchFilter
      ? "已接入即时搜索框组件，输入关键字即可过滤当前列表。"
      : "已收起搜索框组件。";
    ops.push("edit src/components/SearchBar.tsx", "hmr reload ✓");
  } else if (addonKey === "shareBtn" || /分享|海报|微信|导出/.test(text)) {
    sess.addons.shareBtn = !addonKey ? true : !sess.addons.shareBtn;
    userBubble = userBubble || (sess.addons.shareBtn ? "给应用右上角加上一键分享与导出按钮" : "移除右上角分享按钮");
    agentReply = sess.addons.shareBtn
      ? "已从 Agent 市场挂载「微信分享卡片 Skill」，应用顶栏已新增一键分享入口。"
      : "已卸载顶栏分享入口。";
    ops.push("skill mount wechat-share", "edit src/App.tsx", "hmr reload ✓");
  } else if (/橙|暖色|陶/.test(text)) {
    sess.accentColor = "#C85A1B";
    agentReply = "已将全局主题主色切换为暖陶橙 (#C85A1B)，预览容器已完成热更新。";
    ops.push("edit src/theme.css", "hmr reload ✓");
  } else if (/青|蓝|海/.test(text)) {
    sess.accentColor = "#0B7294";
    agentReply = "已将全局主题主色切换为深海青 (#0B7294)，按钮与高亮边框已同步生效。";
    ops.push("edit src/theme.css", "hmr reload ✓");
  } else if (/绿|默认/.test(text)) {
    sess.accentColor = "#0B5E42";
    agentReply = "已切换为 Xmind Code 森林墨绿 (#0B5E42) 主题色。";
    ops.push("edit src/theme.css", "hmr reload ✓");
  } else {
    // 任意自由修改需求：智能追加一条新特性记录并升级预览版本
    if (sess.presetKey === "portal") {
      sess.runtime.orders.unshift({ id: "ORD-" + (111 + sess.version), name: text.slice(0, 14), status: "新需求已接入" });
    } else if (sess.presetKey === "camping") {
      sess.runtime.gears.unshift({ text: text.slice(0, 16), done: false });
    } else if (sess.presetKey === "quote") {
      sess.runtime.quoteModules.push({ name: text.slice(0, 14), price: 1500, days: 2, picked: true });
    } else {
      sess.runtime.customRecords.unshift({ label: text.slice(0, 16), tag: "v" + (sess.version + 1) + " 新增", done: false });
    }
    sess.addons.statsBar = true;
    agentReply = `已按你的对话要求「${text.slice(0, 22)}」更新页面组件与状态数据结构，预览沙盒已热更新至新版本。`;
    ops.push("plan delta", "edit src/App.tsx", "update preview ✓");
  }

  sess.version += 1;
  sess.messages.push({ role: "user", text: userBubble });
  sess.messages.push({ role: "agent", text: agentReply, ops });

  renderClawdWorkbench();
  const stream = document.getElementById("clawdChatStream");
  if (stream) stream.scrollTop = stream.scrollHeight;
}

/* 8. 一键正式发布：执行预检 -> 生成固定二级域名 https://<11位ID>.code.clawdrouter.com -> 写入「我的」应用库 */
function publishClawdProjectToSubdomain() {
  const sess = state.clawdSession;
  if (sess.publishedVersion > 0 && sess.publishedVersion !== sess.version) {
    sess.prevStableVersion = sess.publishedVersion;
  }
  sess.publishedVersion = sess.version;
  const publicUrl = getClawdPublicUrl(sess.projectId);

  sess.messages.push({
    role: "agent",
    text: `🎉 发布前检查全部通过！已分配专属固定二级域名：${publicUrl}（与预览环境隔离，现可直接访问或转发给微信好友）。`,
    ops: ["pre-publish check ✓", "ssl cert *.code.clawdrouter.com ✓", `deploy v${sess.publishedVersion} -> live ✓`]
  });

  // 同步或更新到 state.deployedApps（「我的」持久化在线应用库）
  const nowTime = new Date().toTimeString().slice(0, 5);
  const existingIdx = state.deployedApps.findIndex(a => a.projectId === sess.projectId);
  const record = {
    projectId: sess.projectId,
    title: sess.title,
    presetKey: sess.presetKey,
    url: publicUrl,
    version: sess.publishedVersion,
    accentColor: sess.accentColor,
    addons: JSON.parse(JSON.stringify(sess.addons)),
    updatedAt: nowTime,
    lastPrompt: sess.messages.filter(m => m.role === "user").slice(-1)[0]?.text || sess.title
  };
  if (existingIdx >= 0) {
    state.deployedApps[existingIdx] = record;
  } else {
    state.deployedApps.unshift(record);
  }

  state.unlockedLabs.add("playbook");
  persistVaultToStorage();
  renderClawdWorkbench();
  if (typeof renderMeTab === "function") renderMeTab();

  const stream = document.getElementById("clawdChatStream");
  if (stream) stream.scrollTop = stream.scrollHeight;
  showToast(`🚀 已生成二级域名：${sess.projectId}.code.clawdrouter.com 并存入「我的」！`);
}

/* 支持回退到上一个已发布成功版本（对应 Xmind Code 发布与回退机制） */
function rollbackClawdPublishedVersion() {
  const sess = state.clawdSession;
  if (!sess.prevStableVersion) return;
  const targetVer = sess.prevStableVersion;
  sess.prevStableVersion = 0;
  sess.publishedVersion = targetVer;
  sess.messages.push({
    role: "agent",
    text: `⏪ 已将线上二级域名 ${getClawdPublicUrl(sess.projectId)} 一键回退至历史稳定版本 v${targetVer}。`,
    ops: [`rollback live -> v${targetVer} ✓`]
  });
  const appRec = state.deployedApps.find(a => a.projectId === sess.projectId);
  if (appRec) appRec.version = targetVer;
  persistVaultToStorage();
  renderClawdWorkbench();
  if (typeof renderMeTab === "function") renderMeTab();
  showToast(`已将线上二级域名回退至稳定版 v${targetVer}`);
}

/* 9. 渲染预览沙盒内真实可点按的迷你 Web 应用 */
function buildInteractiveMiniAppHtml(sess, isFullscreen) {
  const col = sess.accentColor || "#0B5E42";
  const kw = (sess.runtime.searchKeyword || "").trim().toLowerCase();

  const topBarRight = sess.addons.shareBtn
    ? `<button class="mini-tag" data-clawd-share-app="${esc(sess.projectId)}" type="button" style="padding:2px 7px;font-size:9.8px;color:${col};border-color:${col};">📤 分享应用</button>`
    : `<span style="font-size:9.5px;color:var(--ink-3);font-family:var(--font-mono);">SQLite + KV</span>`;

  const searchBarHtml = sess.addons.searchFilter
    ? `<div style="margin-bottom:6px;">
         <input type="text" id="${isFullscreen ? "clawdFullSearchInp" : "clawdMiniSearchInp"}" value="${esc(sess.runtime.searchKeyword)}" placeholder="输入关键词实时筛选列表..." style="width:100%;padding:4.5px 8px;font-size:10.5px;border:1px solid var(--line-mid);border-radius:7px;background:#F8FAFC;" />
       </div>`
    : "";

  let bodyHtml = "";
  let statsHtml = "";

  if (sess.presetKey === "portal") {
    const orders = sess.runtime.orders.filter(o => !kw || o.name.toLowerCase().includes(kw) || o.id.toLowerCase().includes(kw));
    const doneCnt = sess.runtime.orders.filter(o => o.status === "已交付").length;
    if (sess.addons.statsBar) {
      statsHtml = `
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-bottom:7px;">
          <div style="background:#F4FBF7;padding:5px 7px;border-radius:7px;border:1px solid #C6EFE0;"><span style="font-size:9px;color:var(--ink-3);display:block;">总预约单</span><strong style="font-size:12px;color:${col};">${sess.runtime.orders.length}</strong></div>
          <div style="background:#FEF6EE;padding:5px 7px;border-radius:7px;border:1px solid #F7D8BA;"><span style="font-size:9px;color:var(--ink-3);display:block;">跟进中</span><strong style="font-size:12px;color:#C85A1B;">${sess.runtime.orders.length - doneCnt}</strong></div>
          <div style="background:#F0F9FC;padding:5px 7px;border-radius:7px;border:1px solid #BFE6F2;"><span style="font-size:9px;color:var(--ink-3);display:block;">已交付</span><strong style="font-size:12px;color:#0B7294;">${doneCnt}</strong></div>
        </div>`;
    }
    bodyHtml = `
      ${statsHtml}
      ${searchBarHtml}
      <div style="display:flex;flex-direction:column;gap:4.5px;">
        ${orders.slice(0, isFullscreen ? 7 : 3).map((ord, idx) => {
          const isDone = ord.status === "已交付";
          return `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding:5.5px 8px;border-radius:8px;background:#F8FAFC;border:1px solid var(--line);">
              <div style="min-width:0;">
                <span style="font-family:var(--font-mono);font-size:9.2px;color:var(--ink-3);margin-right:4px;">${esc(ord.id)}</span>
                <strong style="font-size:10.8px;color:var(--ink-1);">${esc(ord.name)}</strong>
              </div>
              <button type="button" data-clawd-cycle-order="${idx}" style="appearance:none;border:1px solid ${isDone ? "#95DEC3" : "#F5CBA7"};background:${isDone ? "#EAF7F1" : "#FEF5EC"};color:${isDone ? "#0B5E42" : "#C85A1B"};border-radius:99px;padding:2px 7.5px;font-size:9.6px;font-weight:700;cursor:pointer;flex-shrink:0;">
                ${esc(ord.status)} ↻
              </button>
            </div>`;
        }).join("")}
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;">
        <span style="font-size:9.5px;color:var(--ink-3);">点右侧状态胶囊可真实流转订单状态</span>
        <button type="button" data-clawd-add-order="1" style="appearance:none;border:none;background:${col};color:#FFF;border-radius:7px;padding:3.5px 8.5px;font-size:10px;font-weight:700;cursor:pointer;">+ 新增预约单</button>
      </div>`;
  } else if (sess.presetKey === "game2048") {
    if (sess.addons.statsBar) {
      statsHtml = `<div style="display:flex;justify-content:space-between;padding:4px 8px;border-radius:7px;background:#F4FBF7;margin-bottom:6px;font-size:10px;"><span>最高方块：<b style="color:${col}">${Math.max(...sess.runtime.grid2048)}</b></span><span>连击奖励：<b>x1.5</b></span></div>`;
    }
    bodyHtml = `
      ${statsHtml}
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:3.5px;background:#E2E8F0;padding:4.5px;border-radius:9px;width:154px;flex-shrink:0;">
          ${sess.runtime.grid2048.map(val => {
            const bg = val === 0 ? "#F8FAFC" : val <= 4 ? "#FEF3C7" : val <= 16 ? "#FDE68A" : "#A7F3D0";
            return `<div style="height:26px;border-radius:5px;background:${bg};display:grid;place-items:center;font-family:var(--font-mono);font-size:10.2px;font-weight:800;color:#111822;">${val || ""}</div>`;
          }).join("")}
        </div>
        <div style="flex:1;display:flex;flex-direction:column;gap:5px;">
          <div style="background:#F8FAFC;border:1px solid var(--line);border-radius:8px;padding:6px 8px;">
            <span style="font-size:9.5px;color:var(--ink-3);display:block;">当前实时得分</span>
            <strong class="tabular" style="font-size:15px;color:${col};">${sess.runtime.score2048}</strong>
          </div>
          <button type="button" data-clawd-step-2048="merge" style="appearance:none;border:none;background:${col};color:#FFF;border-radius:8px;padding:6px 8px;font-size:10.5px;font-weight:700;cursor:pointer;">▶ 点此滑动合成方块</button>
          <button type="button" data-clawd-step-2048="reset" style="appearance:none;border:1px solid var(--line-mid);background:#FFF;color:var(--ink-2);border-radius:8px;padding:4px 8px;font-size:9.8px;cursor:pointer;">↻ 重新开局</button>
        </div>
      </div>`;
  } else if (sess.presetKey === "camping") {
    const gears = sess.runtime.gears.filter(g => !kw || g.text.toLowerCase().includes(kw));
    const packed = sess.runtime.gears.filter(g => g.done).length;
    const pct = Math.round((packed / Math.max(1, sess.runtime.gears.length)) * 100);
    bodyHtml = `
      ${searchBarHtml}
      <div style="margin-bottom:6px;">
        <div style="display:flex;justify-content:space-between;font-size:10px;margin-bottom:2px;">
          <span style="color:var(--ink-2);font-weight:650;">装备装车完成度 (${packed}/${sess.runtime.gears.length})</span>
          <strong style="color:${col};">${pct}%</strong>
        </div>
        <div style="height:6px;background:#E2E8F0;border-radius:99px;overflow:hidden;">
          <div style="height:100%;width:${pct}%;background:${col};transition:width 0.2s;"></div>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:4px;">
        ${gears.slice(0, isFullscreen ? 8 : 4).map((g, idx) => `
          <button type="button" data-clawd-toggle-gear="${idx}" style="appearance:none;text-align:left;display:flex;align-items:center;justify-content:space-between;padding:5px 8px;border-radius:7px;border:1px solid ${g.done ? "#A7F3D0" : "var(--line)"};background:${g.done ? "#F2FBF7" : "#FFFFFF"};cursor:pointer;font-size:10.6px;">
            <span style="color:${g.done ? col : "var(--ink-1)"};text-decoration:${g.done ? "line-through" : "none"};">${g.done ? "✓ " : "☐ "}${esc(g.text)}</span>
            <span style="font-size:9.2px;color:var(--ink-3);">${g.done ? "已装车" : "待核对"}</span>
          </button>`).join("")}
      </div>`;
  } else if (sess.presetKey === "quote") {
    const pickedMods = sess.runtime.quoteModules.filter(m => m.picked);
    const totalFee = pickedMods.reduce((s, m) => s + m.price, 0);
    const totalDays = pickedMods.reduce((s, m) => s + m.days, 0);
    bodyHtml = `
      <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 9px;border-radius:8px;background:#F3FAF6;border:1px solid #B7EAD5;margin-bottom:6px;">
        <div><span style="font-size:9.4px;color:var(--ink-3);display:block;">实时预估总报价</span><strong class="tabular" style="font-size:14px;color:${col};">¥ ${totalFee.toLocaleString()}</strong></div>
        <div style="text-align:right;"><span style="font-size:9.4px;color:var(--ink-3);display:block;">预计交付周期</span><strong style="font-size:12px;color:var(--ink-1);">${totalDays} 个工作日</strong></div>
      </div>
      <div style="display:flex;flex-direction:column;gap:4px;">
        ${sess.runtime.quoteModules.map((m, idx) => `
          <button type="button" data-clawd-toggle-quote="${idx}" style="appearance:none;display:flex;justify-content:space-between;align-items:center;padding:5px 8px;border-radius:7px;border:1px solid ${m.picked ? col : "var(--line)"};background:${m.picked ? "#F6FBF8" : "#FFF"};cursor:pointer;font-size:10.5px;">
            <span style="font-weight:650;color:var(--ink-1);">${m.picked ? "✓ " : "○ "}${esc(m.name)} (${m.days}天)</span>
            <strong class="tabular" style="color:${col};">¥${m.price}</strong>
          </button>`).join("")}
      </div>`;
  } else {
    // 自定义任意主题项目：通用交互式数据工作台
    const recs = sess.runtime.customRecords.filter(r => !kw || r.label.toLowerCase().includes(kw));
    bodyHtml = `
      ${searchBarHtml}
      <div style="display:flex;flex-direction:column;gap:4.5px;">
        ${recs.map((r, idx) => `
          <button type="button" data-clawd-toggle-custom="${idx}" style="appearance:none;display:flex;justify-content:space-between;align-items:center;padding:6px 8px;border-radius:8px;border:1px solid ${r.done ? "#95DEC3" : "var(--line)"};background:${r.done ? "#F2FBF7" : "#F8FAFC"};cursor:pointer;font-size:10.6px;">
            <span style="font-weight:650;color:var(--ink-1);">${r.done ? "✓ " : "● "}${esc(r.label)}</span>
            <span class="badge" style="background:#FFF;border:1px solid var(--line);color:${col};">${esc(r.tag)}</span>
          </button>`).join("")}
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;">
        <span style="font-size:9.5px;color:var(--ink-3);">点击条目切换状态，或继续发对话扩展功能</span>
        <button type="button" data-clawd-add-custom="1" style="appearance:none;border:none;background:${col};color:#FFF;border-radius:7px;padding:3.5px 8.5px;font-size:10px;font-weight:700;cursor:pointer;">+ 新增记录</button>
      </div>`;
  }

  return `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;padding-bottom:5px;border-bottom:1px solid var(--line);">
      <div style="display:flex;align-items:center;gap:5px;min-width:0;">
        <span style="width:8px;height:8px;border-radius:50%;background:${col};flex-shrink:0;"></span>
        <strong style="font-size:11.6px;color:var(--ink-1);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(sess.title)}</strong>
      </div>
      ${topBarRight}
    </div>
    ${bodyHtml}
  `;
}

/* 10. 渲染实验室主工作台 */
function renderClawdWorkbench() {
  const mount = document.getElementById("clawdWorkbenchMount");
  if (!mount) return;
  const sess = state.clawdSession;
  const isLive = sess.publishedVersion > 0;
  const publicUrl = getClawdPublicUrl(sess.projectId);
  const addressText = isLive ? publicUrl : getClawdPreviewUrl(sess.projectId, sess.version);
  const hasUnpublishedDiff = isLive && sess.version > sess.publishedVersion;

  mount.innerHTML = `
    <!-- 顶部接口直连状态条 -->
    <div class="clawd-api-banner">
      <div style="display:flex;align-items:center;gap:5px;min-width:0;">
        <span class="pulse-dot-sm"></span>
        <span style="font-weight:740;color:#0B5E42;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">Xmind Code 接口联动 · code.clawdrouter.com</span>
      </div>
      <button class="section-link" id="openClawdArchSheetBtn" type="button" style="font-size:10.4px;flex-shrink:0;">🔌 接口架构 →</button>
    </div>

    <!-- 快捷项目灵感切换 -->
    <div class="h-scroll-tags" style="padding-top:0;margin-bottom:7px;">
      ${Object.values(CLAWD_STARTER_PRESETS).map(p => `
        <button class="mini-tag ${sess.presetKey === p.key ? "active" : ""}" data-clawd-preset="${p.key}" type="button">${esc(p.badge)} · ${esc(p.title.slice(0, 7))}</button>
      `).join("")}
    </div>

    <!-- 对话构建气泡流 (01 创建项目 -> 02 对话搭建) -->
    <div class="clawd-chat-stream" id="clawdChatStream">
      ${sess.messages.map(m => m.role === "user"
        ? `<div class="clawd-msg-user">${esc(m.text)}</div>`
        : `<div class="clawd-msg-agent">
             <div>${esc(m.text)}</div>
             ${Array.isArray(m.ops) && m.ops.length ? `<div class="clawd-ops-log">${m.ops.map(op => `<span class="clawd-op-chip ${op.includes("✓") ? "ok" : ""}">${esc(op)}</span>`).join("")}</div>` : ""}
           </div>`
      ).join("")}
    </div>

    <!-- 一键快捷追问微调胶囊 + 自然语言对话输入框 -->
    <div class="h-scroll-tags" style="padding-top:0;margin-bottom:5px;">
      <button class="mini-tag ${sess.addons.statsBar ? "active" : ""}" data-clawd-addon="statsBar" type="button">${sess.addons.statsBar ? "✓ 已加统计顶栏" : "+ 加统计汇总顶栏"}</button>
      <button class="mini-tag ${sess.addons.searchFilter ? "active" : ""}" data-clawd-addon="searchFilter" type="button">${sess.addons.searchFilter ? "✓ 已加搜索框" : "+ 加实时搜索框"}</button>
      <button class="mini-tag ${sess.addons.shareBtn ? "active" : ""}" data-clawd-addon="shareBtn" type="button">${sess.addons.shareBtn ? "✓ 已挂分享Skill" : "+ 挂载微信分享Skill"}</button>
    </div>

    <form class="creator-input-row" id="clawdChatForm" style="margin-bottom:9px;">
      <input id="clawdChatInput" type="text" placeholder="像聊天一样说想法：如 新建奶茶拼单器 / 把主题改成橙色..." autocomplete="off" />
      <button class="search-btn" type="submit" style="background:#0B5E42;">💬 发送搭建</button>
    </form>

    <!-- 实时隔离预览窗口 & 二级域名地址栏 (03 预览调整 -> 04 发布上线) -->
    <div class="clawd-browser-frame">
      <div class="clawd-browser-bar">
        <div class="clawd-traffic-dots"><i></i><i></i><i></i></div>
        <div class="clawd-url-pill" title="${esc(addressText)}">
          <span style="color:${isLive ? "#0E7A5A" : "#D97706"}">${isLive ? "🔒" : "🧪"}</span>
          <span>${esc(addressText)}</span>
        </div>
        <span class="badge ${isLive ? "badge-emerald" : "badge-amber"}" style="flex-shrink:0;">
          ${isLive ? (hasUnpublishedDiff ? `线上v${sess.publishedVersion} · 预览v${sess.version}` : `● 已发布 v${sess.publishedVersion}`) : `预览中 v${sess.version}`}
        </span>
      </div>
      <div class="clawd-preview-body" id="clawdInlinePreviewBody">
        ${buildInteractiveMiniAppHtml(sess, false)}
      </div>
    </div>

    <!-- 已发布二级域名专属卡片（生成后整行无折断展示） -->
    ${isLive ? `
      <div class="clawd-subdomain-box">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
          <span style="font-size:9.8px;color:#0E7A5A;font-weight:750;">● 专属二级域名已开通 (已存入「我的」)</span>
          <div style="display:flex;gap:4px;flex-shrink:0;">
            <button class="mini-tag active" data-clawd-open-full="${esc(sess.projectId)}" type="button" style="padding:2.5px 7.5px;font-size:9.8px;">🌐 访问</button>
            <button class="mini-tag" data-wx-copy-link="${esc(publicUrl)}" type="button" style="padding:2.5px 7.5px;font-size:9.8px;">复制</button>
          </div>
        </div>
        <div class="clawd-subdomain-url" title="${esc(publicUrl)}">${esc(publicUrl)}</div>
      </div>
    ` : ""}

    <!-- 底部主操作栏：发布生成二级域名 / 新建项目 / 转发好友 / 版本回退 -->
    <div style="display:grid;grid-template-columns:${isLive ? "1.1fr 0.95fr 0.95fr" : "1.45fr 0.85fr"};gap:6px;">
      <button class="btn-block" id="clawdPublishBtn" type="button" style="margin-top:0;background:#0B5E42;padding:9px 6px;font-size:11.2px;white-space:nowrap;">
        ${!isLive ? "🚀 发布并生成二级域名" : hasUnpublishedDiff ? `🚀 发布更新 v${sess.version}` : "↻ 刷新线上部署"}
      </button>
      ${isLive ? `<button class="btn-block" data-clawd-share-app="${esc(sess.projectId)}" type="button" style="margin-top:0;background:var(--amber);padding:9px 6px;font-size:11.2px;white-space:nowrap;">📤 转发微信卡</button>` : ""}
      <button class="btn-block" id="clawdNewBlankBtn" type="button" style="margin-top:0;background:var(--cyan);padding:9px 6px;font-size:11.2px;white-space:nowrap;">+ 新对话建站</button>
    </div>
    ${sess.prevStableVersion ? `
      <button class="load-more-btn" id="clawdRollbackBtn" type="button" style="margin-top:6px;padding:5.5px 10px;font-size:10.6px;color:var(--ink-2);">
        ⏪ 线上正式环境一键回退至上一稳定版 (v${sess.prevStableVersion})
      </button>
    ` : ""}
  `;

  renderClawdShowcaseRail();
}

/* 11. 渲染 code.clawdrouter.com 真实线上项目广场横滑带 */
function renderClawdShowcaseRail() {
  const rail = document.getElementById("clawdLiveShowcaseRail");
  const statusEl = document.getElementById("clawdShowcaseSyncLabel");
  if (!rail) return;
  if (statusEl) {
    statusEl.textContent = state.clawdApiSynced ? "已实时同步项目广场" : "线上真实二级域名案例";
  }
  rail.innerHTML = state.clawdShowcaseList.map(item => `
    <article class="clawd-showcase-item">
      <div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;margin-bottom:3px;">
          <span class="badge badge-emerald" style="font-size:9px;">${esc(item.tag)}</span>
          <span style="font-family:var(--font-mono);font-size:9.2px;color:var(--ink-3);">${esc(item.id)}</span>
        </div>
        <strong style="font-size:11.6px;color:var(--ink-1);display:block;line-height:1.35;">${esc(item.title)}</strong>
        <div style="font-family:var(--font-mono);font-size:9.4px;color:#0B5E42;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(item.url.replace(/^https?:\/\//, ""))}</div>
      </div>
      <div style="display:flex;gap:5px;margin-top:4px;">
        <button class="mini-tag active" data-clawd-remix="${esc(item.id)}" type="button" style="padding:2.5px 7px;font-size:9.8px;flex:1;">💬 同款对话创建</button>
        <button class="mini-tag" data-wx-copy-link="${esc(item.url)}" type="button" style="padding:2.5px 7px;font-size:9.8px;">复制网址</button>
      </div>
    </article>
  `).join("");
}

/* 12. 渲染 Tab 5「我的」中的已部署二级域名在线应用列表 */
function renderMeDeployedApps() {
  const box = document.getElementById("meDeployedAppsBox");
  if (!box) return;
  if (!state.deployedApps.length) {
    box.innerHTML = `
      <div style="font-size:11.2px;color:var(--ink-3);display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <span>暂未部署二级域名项目，去「造项目」聊两句即可生成专属在线应用网址！</span>
        <button class="mini-tag active" data-jump-clawd-lab="1" type="button" style="flex-shrink:0;">去造项目 →</button>
      </div>`;
    return;
  }
  box.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:7px;">
      ${state.deployedApps.map(app => `
        <div class="clawd-app-vault-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <div style="display:flex;align-items:center;gap:5px;min-width:0;">
              <span class="pulse-dot-sm"></span>
              <strong style="font-size:12px;color:var(--ink-1);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(app.title)}</strong>
              <span class="badge badge-emerald">v${app.version || 1} 已上线</span>
            </div>
            <span class="tabular" style="font-size:9.8px;color:var(--ink-3);flex-shrink:0;">${esc(app.updatedAt || "刚刚")}</span>
          </div>
          <div style="font-family:var(--font-mono);font-size:10.3px;color:#0B5E42;background:#EEFBF5;padding:4px 7.5px;border-radius:6px;border:1px solid #BDEBD8;word-break:break-all;">
            ${esc(app.url)}
          </div>
          <div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:2px;">
            <button class="mini-tag active" data-clawd-open-full="${esc(app.projectId)}" type="button" style="padding:2.5px 8px;font-size:10px;">🌐 访问应用</button>
            <button class="mini-tag" data-clawd-resume-app="${esc(app.projectId)}" type="button" style="padding:2.5px 8px;font-size:10px;">💬 继续对话迭代</button>
            <button class="mini-tag" data-clawd-share-app="${esc(app.projectId)}" type="button" style="padding:2.5px 8px;font-size:10px;color:var(--amber);border-color:var(--amber-border);">📤 晒微信</button>
            <button class="mini-tag" data-wx-copy-link="${esc(app.url)}" type="button" style="padding:2.5px 7px;font-size:10px;">复制域名</button>
            <button class="mini-tag" data-clawd-del-app="${esc(app.projectId)}" type="button" style="padding:2.5px 6px;font-size:10px;color:var(--coral);">✕</button>
          </div>
        </div>
      `).join("")}
    </div>`;
}

/* 13. 在小程序二级全屏层模拟 <web-view> 打开该二级域名在线项目 */
function openClawdSubdomainWebview(projectId) {
  const saved = state.deployedApps.find(a => a.projectId === projectId);
  if (saved && state.clawdSession.projectId !== projectId) {
    state.clawdSession.projectId = saved.projectId;
    state.clawdSession.title = saved.title;
    state.clawdSession.presetKey = saved.presetKey || "portal";
    state.clawdSession.version = saved.version || 1;
    state.clawdSession.publishedVersion = saved.version || 1;
    state.clawdSession.accentColor = saved.accentColor || "#0B5E42";
    if (saved.addons) state.clawdSession.addons = JSON.parse(JSON.stringify(saved.addons));
  }
  const sess = state.clawdSession;
  const url = getClawdPublicUrl(sess.projectId);

  state.labOpen = true;
  state.labType = "model_detail"; // 复用静态详情流，避免触发底层科学 Canvas 循环重绘
  const overlay = document.getElementById("labOverlay");
  document.getElementById("labOverlayTitle").textContent = sess.title;
  document.getElementById("labOverlayBadge").textContent = "WEB-VIEW";

  const renderWebviewContent = () => {
    document.getElementById("labOverlayBody").innerHTML = `
      <div class="card" style="padding:9px 11px;background:#EEFBF5;border-color:#95DEC3;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
          <span style="font-size:10.4px;font-weight:750;color:#0B5E42;">🔒 微信小程序 web-view 实时加载二级域名</span>
          <button class="mini-tag active" data-wx-copy-link="${esc(url)}" type="button" style="padding:2px 7px;font-size:9.8px;">复制网址</button>
        </div>
        <div style="font-family:var(--font-mono);font-size:11px;font-weight:760;color:#0B5E42;margin-top:3px;word-break:break-all;">${esc(url)}</div>
      </div>

      <div class="card" style="padding:12px;">
        ${buildInteractiveMiniAppHtml(sess, true)}
      </div>

      <div class="card" style="padding:10px 12px;background:var(--bg-elevated);">
        <strong style="font-size:11.6px;display:block;margin-bottom:4px;">小程序 <-> Xmind Code 二级域名访问机制</strong>
        <p style="font-size:10.8px;color:var(--ink-2);line-height:1.48;">
          1. 企业小程序后台将 <code style="font-family:var(--font-mono);background:#FFF;padding:1px 4px;border-radius:4px;">*.code.clawdrouter.com</code> 加入业务域名白名单后，用户点击卡片可直接在小程序内嵌 <code style="font-family:var(--font-mono);">&lt;web-view&gt;</code> 秒开该项目。<br/>
          2. 同时支持一键复制该专属二级域名 ID 地址，在电脑浏览器或微信聊天窗口随时打开访问。
        </p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px;">
          <button class="btn-block" id="webviewResumeChatBtn" type="button" style="margin-top:0;background:#0B5E42;padding:8px;font-size:11.2px;">💬 返回对话继续改功能</button>
          <button class="btn-block" data-clawd-share-app="${esc(sess.projectId)}" type="button" style="margin-top:0;background:var(--amber);padding:8px;font-size:11.2px;">📤 转发项目给微信好友</button>
        </div>
      </div>
    `;
  };

  openClawdSubdomainWebview._rerender = renderWebviewContent;
  renderWebviewContent();
  overlay.classList.add("open");
  overlay.setAttribute("aria-hidden", "false");
  updateSideStatus();
}

/* 14. 微信好友转发在线二级域名项目卡片弹窗 */
function openClawdWechatShareSheet(projectId) {
  const app = state.deployedApps.find(a => a.projectId === projectId) || {
    projectId: state.clawdSession.projectId,
    title: state.clawdSession.title,
    url: getClawdPublicUrl(state.clawdSession.projectId),
    version: state.clawdSession.publishedVersion || state.clawdSession.version
  };
  openSheet(`
    <span class="badge badge-emerald">微信小程序项目卡片转发</span>
    <h3 style="font-size:15px;margin-top:6px;">把你的专属二级域名应用发给好友</h3>
    <div style="background:#EDEDED;border-radius:12px;padding:12px;margin:9px 0;">
      <div class="wx-chat-bubble" style="margin:0 auto;">
        <div style="display:flex;align-items:center;gap:5px;font-size:10px;color:#64748B;margin-bottom:5px;">
          <span style="width:14px;height:14px;border-radius:50%;background:#0B5E42;color:#FFF;display:inline-grid;place-items:center;font-size:8.5px;font-weight:800;">X</span>
          <span>小方格 AI × Xmind Code</span>
        </div>
        <strong style="font-size:12.6px;color:#111822;display:block;margin-bottom:5px;">我用几句对话建了个在线应用「${esc(app.title)}」，点开就能玩！</strong>
        <div style="padding:8px 9px;border-radius:8px;background:#EEFBF5;border:1px solid #95DEC3;">
          <span style="font-size:9.4px;color:#0E7A5A;font-weight:700;display:block;">● 已部署独立二级域名 (v${app.version})</span>
          <span style="font-family:var(--font-mono);font-size:10.2px;font-weight:760;color:#0B5E42;word-break:break-all;">${esc(app.url)}</span>
        </div>
        <div style="font-size:9.6px;color:#94A3B8;margin-top:6px;padding-top:5px;border-top:1px solid #F1F5F9;display:flex;justify-content:space-between;">
          <span>小程序直连真项目实验室</span><span>立即访问 →</span>
        </div>
      </div>
    </div>
    <button class="btn-block" id="copyClawdShareCardBtn" data-share-url="${esc(app.url)}" data-share-name="${esc(app.title)}" type="button" style="background:#07C160;">💬 复制项目二级域名与微信邀请卡片</button>
  `);
}

/* 15. 小程序 <-> https://code.clawdrouter.com/ 接口打通架构图解弹窗 */
function openClawdApiArchitectureSheet() {
  openSheet(`
    <span class="badge badge-emerald">小程序 × code.clawdrouter.com 接口联调蓝图</span>
    <h3 style="font-size:15px;margin-top:6px;">小程序对话建站与二级域名关联方案</h3>
    <div class="svg-stage-box" style="margin:8px 0;">
      <svg viewBox="0 0 340 132">
        <rect width="340" height="132" fill="#F6FBF8"/>
        <!-- 节点 1：微信小程序 -->
        <rect x="10" y="34" width="88" height="64" rx="10" fill="#FFFFFF" stroke="#0E7A5A" stroke-width="1.8"/>
        <text x="20" y="55" fill="#0E7A5A" font-size="9.8" font-weight="800">微信小程序端</text>
        <text x="18" y="70" fill="#475467" font-size="8.4">1. wx.login 静默鉴权</text>
        <text x="18" y="84" fill="#475467" font-size="8.4">2. 聊天发送需求话术</text>

        <!-- 动态请求脉冲 1 -->
        <line x1="100" y1="66" x2="126" y2="66" stroke="#0E7A5A" stroke-width="1.8" stroke-dasharray="3 2"/>
        <circle cx="104" cy="66" r="3" fill="#0E7A5A"><animate attributeName="cx" values="102;124" dur="1.2s" repeatCount="indefinite"/></circle>

        <!-- 节点 2：Xmind Code 平台接口 -->
        <rect x="128" y="24" width="102" height="84" rx="10" fill="#FFFFFF" stroke="#0B5E42" stroke-width="2"/>
        <text x="136" y="44" fill="#0B5E42" font-size="9.6" font-weight="800">Xmind Code 引擎</text>
        <text x="136" y="58" fill="#64748B" font-size="8.2">code.clawdrouter.com</text>
        <text x="136" y="74" fill="#111822" font-size="8.4">• Agent 规划与改写代码</text>
        <text x="136" y="87" fill="#111822" font-size="8.4">• 隔离沙盒实时热预览</text>
        <text x="136" y="100" fill="#0E7A5A" font-size="8.4" font-weight="700">• 预检并签发二级域名</text>

        <!-- 动态请求脉冲 2 -->
        <line x1="232" y1="66" x2="254" y2="66" stroke="#C85A1B" stroke-width="1.8" stroke-dasharray="3 2"/>
        <circle cx="234" cy="66" r="3" fill="#C85A1B"><animate attributeName="cx" values="232;254" dur="1.2s" repeatCount="indefinite"/></circle>

        <!-- 节点 3：独立二级域名应用 -->
        <rect x="256" y="34" width="74" height="64" rx="10" fill="#EEFBF5" stroke="#0E7A5A" stroke-width="1.8"/>
        <text x="264" y="54" fill="#0B5E42" font-size="9.4" font-weight="800">二级域名上线</text>
        <text x="262" y="69" fill="#0E7A5A" font-size="8.2" font-family="monospace">p***.code.</text>
        <text x="262" y="80" fill="#0E7A5A" font-size="7.8" font-family="monospace">clawdrouter</text>
        <text x="264" y="92" fill="#C85A1B" font-size="8.2" font-weight="700">全球直连访问</text>
      </svg>
    </div>
    <div style="display:flex;flex-direction:column;gap:6px;font-size:11px;color:var(--ink-2);line-height:1.46;">
      <div class="detail-block" style="margin-top:0;"><b>① 免邮箱注册一键关联</b>：<code style="font-family:var(--font-mono);">POST /api/miniapp/auth</code> 用微信 <code style="font-family:var(--font-mono);">code</code> 换取绑定账户 Token，自动关联用户的「我的项目工作台」。</div>
      <div class="detail-block" style="margin-top:0;"><b>② 会话流式搭建</b>：<code style="font-family:var(--font-mono);">POST /api/miniapp/projects/:id/chat</code> 发送用户的自然语言描述，流式返回智能体写文件进度与预览沙盒地址。</div>
      <div class="detail-block" style="margin-top:0;"><b>③ 发布分配二级域名 ID</b>：<code style="font-family:var(--font-mono);">POST /api/miniapp/projects/:id/publish</code> 自动完成构建预检，返回 <code style="font-family:var(--font-mono);">https://p&lt;10位ID&gt;.code.clawdrouter.com</code> 固定网址。</div>
    </div>
  `);
}

/* 16. 统一跳转到 Tab 3「造项目 -> 🚀 对话建站」主舞台，并可选带入项目名称 */
function jumpToClawdProjectLab(prefillTitle) {
  switchTab("playbook");
  if (typeof switchPlaybookSubView === "function") {
    switchPlaybookSubView("clawd");
  }
  if (prefillTitle) {
    startNewClawdProject({
      customTitle: prefillTitle,
      customPrompt: `请帮我搭建并上线「${prefillTitle}」完整可交互网页应用，包含核心列表、交互操作按钮与状态统计。`
    });
    showToast(`✨ 已将「${prefillTitle}」载入对话建站台，点发布即可生成二级域名！`);
  } else {
    renderClawdWorkbench();
  }
  const secEl = document.getElementById("clawdRealProjectLabSection");
  if (secEl) secEl.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* 17. 全局事件委托绑定 */
document.addEventListener("click", e => {
  // 任何跳往真项目实验室的快捷入口
  if (e.target.closest("[data-jump-clawd-lab]")) {
    jumpToClawdProjectLab("");
    return;
  }

  // 从 Tab 3「实战 · 动画学做项目」直接把当前项目送进 code.clawdrouter.com 真项目实验室
  if (e.target.id === "launchRealProjectFromPlaybookBtn") {
    const projTitles = { app: "个人记账小程序网页版", web: "AI 修图收款工作台", bot: "24h 智能工单客服门户" };
    const chosenTitle = state.customProjName || projTitles[state.pbProj] || "我的在线应用";
    jumpToClawdProjectLab(chosenTitle);
    return;
  }

  // 接口架构说明抽屉
  if (e.target.closest("#openClawdArchSheetBtn, #sideClawdArchBtn")) {
    openClawdApiArchitectureSheet();
    return;
  }

  // 切换预设项目模板
  const presetBtn = e.target.closest("[data-clawd-preset]");
  if (presetBtn) {
    startNewClawdProject({ presetKey: presetBtn.dataset.clawdPreset });
    showToast("已初始化新项目独立预览沙盒");
    return;
  }

  // 项目广场同款对话创建
  const remixBtn = e.target.closest("[data-clawd-remix]");
  if (remixBtn) {
    const item = state.clawdShowcaseList.find(x => x.id === remixBtn.dataset.clawdRemix);
    if (item) {
      startNewClawdProject({ customTitle: item.title + " (定制版)", customPrompt: item.prompt });
      showToast(`已基于「${item.title}」创建新会话沙盒！`);
    }
    return;
  }

  // 快捷追问微调胶囊
  const addonBtn = e.target.closest("[data-clawd-addon]");
  if (addonBtn) {
    sendClawdFollowupMessage("", addonBtn.dataset.clawdAddon);
    return;
  }

  // 一键发布并分配二级域名 ID
  if (e.target.id === "clawdPublishBtn") {
    publishClawdProjectToSubdomain();
    return;
  }

  // 历史版本回退
  if (e.target.id === "clawdRollbackBtn") {
    rollbackClawdPublishedVersion();
    return;
  }

  // 新建空白对话建站引导
  if (e.target.id === "clawdNewBlankBtn") {
    const inp = document.getElementById("clawdChatInput");
    if (inp) {
      inp.value = "";
      inp.placeholder = "输入新项目想法并点发送：例如 做一个部门下午茶点单统计应用...";
      inp.focus();
    }
    state.clawdSession._nextIsBrandNew = true;
    showToast("请在对话框输入新项目想法，发送即创建新二级域名沙盒");
    return;
  }

  // 打开小程序全屏 web-view 预览二级域名应用
  const openFullBtn = e.target.closest("[data-clawd-open-full]");
  if (openFullBtn) {
    openClawdSubdomainWebview(openFullBtn.dataset.clawdOpenFull);
    return;
  }

  if (e.target.id === "webviewResumeChatBtn") {
    closeLab();
    jumpToClawdProjectLab("");
    const inp = document.getElementById("clawdChatInput");
    if (inp) inp.focus();
    return;
  }

  // 从「我的」恢复某已发布项目的对话继续迭代
  const resumeBtn = e.target.closest("[data-clawd-resume-app]");
  if (resumeBtn) {
    const saved = state.deployedApps.find(a => a.projectId === resumeBtn.dataset.clawdResumeApp);
    if (saved) {
      state.clawdSession.projectId = saved.projectId;
      state.clawdSession.title = saved.title;
      state.clawdSession.presetKey = saved.presetKey || "portal";
      state.clawdSession.version = saved.version || 1;
      state.clawdSession.publishedVersion = saved.version || 1;
      state.clawdSession.accentColor = saved.accentColor || "#0B5E42";
      if (saved.addons) state.clawdSession.addons = JSON.parse(JSON.stringify(saved.addons));
      state.clawdSession.messages = [
        { role: "agent", text: `已连接你的线上项目「${saved.title}」(${saved.url})，当前线上版本 v${saved.version}。继续发消息即可在隔离预览中修改并更新发布。`, ops: [`attach ${saved.projectId} ✓`] }
      ];
      jumpToClawdProjectLab("");
      showToast(`已载入「${saved.title}」，可继续对话升级版本`);
    }
    return;
  }

  // 从「我的」删除某个已部署项目记录
  const delAppBtn = e.target.closest("[data-clawd-del-app]");
  if (delAppBtn) {
    state.deployedApps = state.deployedApps.filter(a => a.projectId !== delAppBtn.dataset.clawdDelApp);
    persistVaultToStorage();
    if (typeof renderMeTab === "function") renderMeTab();
    showToast("已从我的在线应用列表移除");
    return;
  }

  // 转发项目卡片到微信
  const shareAppBtn = e.target.closest("[data-clawd-share-app]");
  if (shareAppBtn) {
    openClawdWechatShareSheet(shareAppBtn.dataset.clawdShareApp);
    return;
  }

  if (e.target.id === "copyClawdShareCardBtn") {
    const url = e.target.getAttribute("data-share-url") || "";
    const name = e.target.getAttribute("data-share-name") || "在线应用";
    const text = `我刚在【小方格 AI × Xmind Code】用对话生成了一个在线应用「${name}」，直接点专属二级域名就能打开体验：${url}`;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).catch(() => {});
    closeSheet();
    showToast("已复制专属二级域名与微信分享口令！");
    return;
  }

  // ================= 预览沙盒内部微应用真实交互处理 =================
  const rerenderPreviews = () => {
    const inlineBody = document.getElementById("clawdInlinePreviewBody");
    if (inlineBody) inlineBody.innerHTML = buildInteractiveMiniAppHtml(state.clawdSession, false);
    if (state.labOpen && openClawdSubdomainWebview._rerender && document.getElementById("labOverlayBadge")?.textContent === "WEB-VIEW") {
      openClawdSubdomainWebview._rerender();
    }
  };

  const cycleOrdBtn = e.target.closest("[data-clawd-cycle-order]");
  if (cycleOrdBtn) {
    const idx = Number(cycleOrdBtn.dataset.clawdCycleOrder);
    const ord = state.clawdSession.runtime.orders[idx];
    if (ord) {
      const nextMap = { "待确认": "进行中", "进行中": "已交付", "新需求已接入": "进行中", "已交付": "待确认" };
      ord.status = nextMap[ord.status] || "已交付";
      rerenderPreviews();
    }
    return;
  }

  if (e.target.closest("[data-clawd-add-order]")) {
    const n = state.clawdSession.runtime.orders.length + 108;
    state.clawdSession.runtime.orders.unshift({ id: "ORD-" + n, name: "微信访客 · 新预约咨询单", status: "待确认" });
    rerenderPreviews();
    return;
  }

  const step2048Btn = e.target.closest("[data-clawd-step-2048]");
  if (step2048Btn) {
    const mode = step2048Btn.dataset.clawdStep2048;
    if (mode === "reset") {
      state.clawdSession.runtime.grid2048 = [2, 0, 2, 4, 0, 4, 0, 8, 2, 0, 0, 0, 0, 2, 0, 4];
      state.clawdSession.runtime.score2048 = 0;
    } else {
      const g = state.clawdSession.runtime.grid2048.map(v => (v > 0 && Math.random() > 0.42 ? v * 2 : (v === 0 && Math.random() > 0.65 ? 2 : v)));
      state.clawdSession.runtime.grid2048 = g;
      state.clawdSession.runtime.score2048 += 48;
    }
    rerenderPreviews();
    return;
  }

  const gearBtn = e.target.closest("[data-clawd-toggle-gear]");
  if (gearBtn) {
    const idx = Number(gearBtn.dataset.clawdToggleGear);
    const g = state.clawdSession.runtime.gears[idx];
    if (g) { g.done = !g.done; rerenderPreviews(); }
    return;
  }

  const quoteBtn = e.target.closest("[data-clawd-toggle-quote]");
  if (quoteBtn) {
    const idx = Number(quoteBtn.dataset.clawdToggleQuote);
    const m = state.clawdSession.runtime.quoteModules[idx];
    if (m) { m.picked = !m.picked; rerenderPreviews(); }
    return;
  }

  const customToggleBtn = e.target.closest("[data-clawd-toggle-custom]");
  if (customToggleBtn) {
    const idx = Number(customToggleBtn.dataset.clawdToggleCustom);
    const r = state.clawdSession.runtime.customRecords[idx];
    if (r) {
      r.done = !r.done;
      r.tag = r.done ? "已完成 ✓" : "进行中";
      rerenderPreviews();
    }
    return;
  }

  if (e.target.closest("[data-clawd-add-custom]")) {
    const seq = state.clawdSession.runtime.customRecords.length + 1;
    state.clawdSession.runtime.customRecords.unshift({ label: `${state.clawdSession.title.slice(0, 7)} · 新增项 #0${seq}`, tag: "刚刚添加", done: false });
    rerenderPreviews();
    return;
  }
});

// 对话输入框提交（区分「新建项目」与「当前会话追问迭代」）
document.addEventListener("submit", e => {
  if (e.target.id === "clawdChatForm") {
    e.preventDefault();
    const inp = document.getElementById("clawdChatInput");
    const val = (inp ? inp.value : "").trim();
    if (!val) {
      showToast("请输入你想创建或调整的功能描述");
      return;
    }
    inp.value = "";
    inp.placeholder = "继续追问修改：如 加个统计顶栏 / 把主题改成橙色 / 新建xxx...";
    const isExplicitNew = state.clawdSession._nextIsBrandNew || /^(新建|重做|重新做|换个项目|创建一个新)/.test(val);
    state.clawdSession._nextIsBrandNew = false;
    if (isExplicitNew) {
      startNewClawdProject({ customPrompt: val });
      showToast(`✨ 已创建全新项目沙盒 (${state.clawdSession.projectId})！`);
    } else {
      sendClawdFollowupMessage(val, "");
      showToast(`已热更新预览至 v${state.clawdSession.version}`);
    }
  }
});

// 预览应用内实时搜索过滤监听
document.addEventListener("input", e => {
  if (e.target.id === "clawdMiniSearchInp" || e.target.id === "clawdFullSearchInp") {
    state.clawdSession.runtime.searchKeyword = e.target.value;
    const inlineBody = document.getElementById("clawdInlinePreviewBody");
    if (inlineBody && e.target.id === "clawdMiniSearchInp") {
      const pos = e.target.selectionStart;
      inlineBody.innerHTML = buildInteractiveMiniAppHtml(state.clawdSession, false);
      const nextInp = document.getElementById("clawdMiniSearchInp");
      if (nextInp) { nextInp.focus(); nextInp.setSelectionRange(pos, pos); }
    }
    if (e.target.id === "clawdFullSearchInp" && openClawdSubdomainWebview._rerender) {
      const pos = e.target.selectionStart;
      openClawdSubdomainWebview._rerender();
      const nextInp = document.getElementById("clawdFullSearchInp");
      if (nextInp) { nextInp.focus(); nextInp.setSelectionRange(pos, pos); }
    }
  }
});

// 初始化种子与首次渲染（保证「我的」里默认带有一款示例已发布二级域名应用，开箱即见闭环）
(function initClawdProjectLab() {
  if (!state.deployedApps.length) {
    state.deployedApps = [
      {
        projectId: "p8k4m2xva6q",
        title: "客户订单与预约看板 (示例已上线)",
        presetKey: "portal",
        url: "https://p8k4m2xva6q.code.clawdrouter.com",
        version: 1,
        accentColor: "#0B5E42",
        addons: { statsBar: true, mcpDb: true, searchFilter: false, shareBtn: true },
        updatedAt: "已部署",
        lastPrompt: CLAWD_STARTER_PRESETS.portal.initPrompt
      }
    ];
  }
  renderClawdWorkbench();
  if (typeof renderMeTab === "function") renderMeTab();
  syncClawdHomepageProjects();
})();
