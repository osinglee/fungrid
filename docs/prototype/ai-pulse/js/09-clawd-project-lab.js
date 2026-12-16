"use strict";
/* 模块 09：造项目 · 完整模拟工作台（列表筛选 / 模板广场 / 对话 / 预览 / 源码 / 版本与设置）
 * 结构：项目列表 + 场景模板 -> 进入四段式工作台（对话 / 预览 / 代码 / 版本与设置）
 * 后端对接：code.clawdrouter.com（Xmind Code），发布地址形如 https://p<10位>.code.clawdrouter.com
 */

const CLAWD_SUBDOMAIN_SUFFIX = ".code.clawdrouter.com";
const CLAWD_BASE32_CHARS = "abcdefghijklmnopqrstuvwxyz234567";
const PROJECTS_STORAGE_KEY = "fungrid_projects_v2";

const PJ_ACCENT_PALETTE = [
  { name: "松石绿", color: "#0B5E42" },
  { name: "深海蓝", color: "#0B7294" },
  { name: "琥珀橙", color: "#C85A1B" },
  { name: "石墨灰", color: "#1E293B" },
  { name: "莓果红", color: "#B4234E" },
  { name: "橄榄青", color: "#3F6212" }
];

function generateClawdSubdomainId() {
  let out = "p";
  for (let j = 0; j < 10; j++) out += CLAWD_BASE32_CHARS[Math.floor(Math.random() * 32)];
  return out;
}
function getClawdPublicUrl(projectId) {
  return `https://${projectId}${CLAWD_SUBDOMAIN_SUFFIX}`;
}

/* 8 大真实可交互预设 */
const CLAWD_STARTER_PRESETS = {
  comment: {
    label: "教研工具",
    spec: ["页面：评语生成表单、已生成评语库", "功能：选闪光点与语气一键生成、单条复制与批量导出", "数据：学生姓名、标签组合、生成评语本地自动保存"],
    files: ["src/CommentStudio.tsx", "src/templates.ts", "src/export.ts", "clawd.config.json"]
  },
  wrongbook: {
    label: "学习提分",
    spec: ["页面：错题卡片流、学科筛选、新增错题", "功能：点击翻面看错因与举一反三变式题、标记已掌握", "数据：学科、原题、错因、变式题与掌握状态"],
    files: ["src/WrongBook.tsx", "src/cards.ts", "src/styles.css", "clawd.config.json"]
  },
  weekly: {
    label: "职场提效",
    spec: ["页面：事项录入区、周报预览与复制区", "功能：切换汇报风格（结果导向/数据复盘/简洁要点）、一键复制", "数据：本周成果、进行中事项、下周计划"],
    files: ["src/WeeklyReport.tsx", "src/formatter.ts", "src/store.ts", "clawd.config.json"]
  },
  portal: {
    label: "客户运营",
    spec: ["页面：订单列表、新增预约表单", "功能：一键切换订单状态、自定义客户名新增、搜索筛选", "数据：订单号、客户、备注、状态保存在云端"],
    files: ["src/OrderBoard.tsx", "src/db/orders.ts", "api/status.ts", "clawd.config.json"]
  },
  order: {
    label: "团队协作",
    spec: ["页面：饮品菜单、拼单汇总与复制", "功能：增减份数、自动算总价和总杯数、复制拼单文本", "数据：品类、单价、份数与截单时间"],
    files: ["src/TeaOrder.tsx", "src/orderStore.ts", "src/Summary.tsx", "clawd.config.json"]
  },
  camping: {
    label: "生活清单",
    spec: ["页面：装备清单、打包进度条、新增条目", "功能：勾选完成、随时补充新装备、查看打包进度", "数据：装备名称、是否已打包"],
    files: ["src/Checklist.tsx", "src/store.ts", "src/styles.css", "clawd.config.json"]
  },
  quote: {
    label: "商务报价",
    spec: ["页面：功能模块勾选、折扣与报价汇总", "功能：自动算总价和工期、一键复制正式报价单", "数据：模块名、单价、工期、折扣率"],
    files: ["src/QuoteCalc.tsx", "src/pricing.ts", "src/styles.css", "clawd.config.json"]
  },
  game2048: {
    label: "互动游戏",
    spec: ["页面：4×4 游戏棋盘、得分与最高分面板", "功能：上下左右四方向真实滑动合并、重新开局", "数据：当前棋盘、本局得分、历史最高分"],
    files: ["src/Game2048.tsx", "src/gridEngine.ts", "src/styles.css", "clawd.config.json"]
  },
  custom: {
    label: "通用应用",
    spec: ["页面：首页列表、自定义新增栏", "功能：新增条目、切换完成状态、删除与导出", "数据：名称、状态、标签与进度"],
    files: ["src/App.tsx", "src/components/Board.tsx", "src/store.ts", "clawd.config.json"]
  }
};

const FEATURED_TEMPLATES = [
  { key: "comment", title: "班级期末评语生成器", tag: "老师高频", desc: "选闪光点与语气，秒出温暖不重样的学生评语", color: "#0B5E42" },
  { key: "wrongbook", title: "错题举一反三练习卡", tag: "学生提分", desc: "翻转看错因与同类变式题，标记掌握进度", color: "#0B7294" },
  { key: "weekly", title: "打工人周报一键整理器", tag: "职场必备", desc: "填 3 条事项，自动按结果导向排版并一键复制", color: "#1E293B" },
  { key: "portal", title: "客户预约与订单看板", tag: "小微门店", desc: "新增预约、切换状态、实时统计跟进与交付", color: "#C85A1B" },
  { key: "order", title: "部门下午茶拼单神器", tag: "团队日常", desc: "多人点杯自动算总价，一键复制发群下单", color: "#B4234E" },
  { key: "game2048", title: "2048 趣味数字合并", tag: "休闲互动", desc: "支持四方向真实合并算法与最高分记录", color: "#3F6212" }
];

const STARTER_IDEAS = [
  "班级期末评语批量生成器",
  "错题举一反三练习卡",
  "打工人周报一键整理器",
  "部门下午茶拼单小工具",
  "客户预约与订单看板",
  "2048 数字合并小游戏"
];

const ROLE_STARTER_MAP = {
  teacher: ["班级期末评语批量生成器", "错题举一反三练习卡", "课堂随机点名与加分板", "家长会签到座位表"],
  family: ["错题举一反三练习卡", "露营装备打包清单", "孩子每日阅读打卡表", "家庭周末行程表"],
  office: ["打工人周报一键整理器", "部门下午茶拼单小工具", "客户预约与订单看板", "项目开发报价计算器"],
  student: ["错题举一反三练习卡", "期末考点复习闪卡", "2048 数字合并小游戏", "读书报告提纲梳理器"]
};

function detectClawdPresetFromText(txt) {
  const t = String(txt || "").toLowerCase();
  if (/评语|期末|学生评价|家长评语|寄语/.test(t)) return "comment";
  if (/错题|练习卡|闪卡|考点|复习|举一反三|刷题|启发卡/.test(t)) return "wrongbook";
  if (/周报|日报|月报|汇报|复盘|总结/.test(t)) return "weekly";
  if (/2048|游戏|闯关|方块|跑酷/.test(t)) return "game2048";
  if (/点单|下午茶|奶茶|咖啡|外卖|拼单|点餐|订餐/.test(t)) return "order";
  if (/露营|清单|待办|打卡|todo|装备|购物|行程/.test(t)) return "camping";
  if (/报价|计算|算账|账单|记账|费用|预算/.test(t)) return "quote";
  if (/订单|客户|门户|预约|后台|签到/.test(t)) return "portal";
  return "custom";
}

function extractConciseProjectTitle(promptText) {
  const cleaned = String(promptText || "")
    .replace(/^(帮我|请|我想|我要|想)?\s*(做一个|做个|搭建一个|创建一个|开发一个|写个|做)?/, "")
    .split(/[，。！？,.!?\n]/)[0]
    .replace(/^(一个|个)/, "")
    .trim();
  if (!cleaned) return "未命名小工具";
  return cleaned.length > 15 ? cleaned.slice(0, 15) : cleaned;
}

function makeRuntime(title) {
  return {
    // 1. 评语生成器
    commentDraft: {
      studentName: "陈思涵",
      strengths: ["逻辑清晰", "乐于助人"],
      improve: "发言声音可以更自信",
      tone: "温暖鼓励"
    },
    commentRecords: [
      {
        name: "林子墨",
        tone: "温暖鼓励",
        text: "子墨这学期进步非常明显，课堂上思维活跃、逻辑清晰，遇到难题总能沉下心来钻研；平时也乐于帮助同桌整理笔记。如果下学期在公开表达时声音更洪亮自信一些，一定会更加出彩！"
      }
    ],
    // 2. 错题练习卡
    wrongSubject: "全部",
    wrongCards: [
      {
        id: "wb1",
        subject: "数学",
        question: "已知一元二次方程 x² - 5x + 6 = 0 的两根为 a, b，求 a² + b² 的值。",
        reason: "容易直接套公式算错符号，忘记先用韦达定理 a+b=5, ab=6 整体代换。",
        similar: "变式练习：若 x² - 4x + 2 = 0 两根为 m, n，求 1/m + 1/n（提示：通分为 (m+n)/mn = 2）。",
        flipped: false,
        mastered: false
      },
      {
        id: "wb2",
        subject: "英语",
        question: "It is high time that we ____ (take) action to protect the environment.",
        reason: "忽略了 It is high time that 从句必须使用虚拟语气（过去式 took 或 should take）。",
        similar: "变式练习：It's time you ____ (go) to bed.（答案：went / should go）",
        flipped: false,
        mastered: true
      },
      {
        id: "wb3",
        subject: "物理",
        question: "物体在粗糙斜面上匀速下滑时，所受摩擦力方向与大小如何判断？",
        reason: "误把重力当作摩擦力；匀速下滑说明受力平衡，摩擦力 f = mg·sinθ，方向沿斜面向上。",
        similar: "变式练习：若斜面倾角增大到 45° 且仍匀速下滑，动摩擦因数 μ 等于多少？（答案：tan45° = 1）",
        flipped: false,
        mastered: false
      }
    ],
    // 3. 周报整理器
    weeklyStyle: "结果导向",
    weeklyDone: "完成小程序资讯全屏详情页改版，阅读留存率提升 18%\n上线造项目 6 大场景模板，打通预览与源码查看闭环",
    weeklyDoing: "联调团队协作权限与微信分享卡片样式",
    weeklyNext: "开启 200 名种子用户内测并收集高频场景需求",
    weeklyOutput: "",
    // 4. 客户预约订单
    orders: [
      { id: "ORD-108", name: "林女士 · 品牌视觉改版", status: "进行中" },
      { id: "ORD-109", name: "周先生 · 小程序联调", status: "待确认" },
      { id: "ORD-110", name: "陈店长 · 会员预约页", status: "已交付" }
    ],
    // 5. 2048
    grid2048: [2, 0, 2, 4, 0, 4, 0, 8, 2, 0, 4, 0, 0, 2, 0, 16],
    score2048: 128,
    best2048: 256,
    // 6. 露营清单
    gears: [
      { text: "防风天幕与地钉", done: true },
      { text: "卡式炉 + 气罐 2 瓶", done: true },
      { text: "户外移动电源", done: false },
      { text: "折叠露营椅 x4", done: false }
    ],
    // 7. 报价单
    quoteDiscount: 100,
    quoteModules: [
      { name: "小程序前端页面", price: 3200, days: 4, picked: true },
      { name: "后端接口与数据库", price: 2800, days: 3, picked: true },
      { name: "微信分享海报", price: 1200, days: 1, picked: false }
    ],
    // 8. 下午茶点单
    menu: [
      { name: "冰美式", price: 18, count: 3 },
      { name: "生椰拿铁", price: 22, count: 2 },
      { name: "茉莉奶绿", price: 16, count: 1 },
      { name: "抹茶毛巾卷", price: 26, count: 0 }
    ],
    // 9. 通用
    customRecords: [
      { label: `${String(title).slice(0, 8)} 核心事项 A`, tag: "已完成", done: true },
      { label: `${String(title).slice(0, 8)} 待推进事项 B`, tag: "进行中", done: false }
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

function cloneObj(o) {
  try { return JSON.parse(JSON.stringify(o)); } catch (_) { return o; }
}

function createProject(idea, forcePresetKey) {
  const title = extractConciseProjectTitle(idea);
  const presetKey = forcePresetKey || detectClawdPresetFromText(idea);
  const preset = CLAWD_STARTER_PRESETS[presetKey] || CLAWD_STARTER_PRESETS.custom;
  return {
    projectId: generateClawdSubdomainId(),
    title,
    presetKey,
    stage: "clarify", // clarify -> confirm -> built
    spec: preset.spec.slice(),
    accentColor: "#0B5E42",
    version: 0,
    publishedVersion: 0,
    visits: 0,
    addons: { statsBar: false, searchFilter: false, shareBtn: false, exportBtn: true },
    history: [],
    messages: [],
    runtime: makeRuntime(title),
    updatedAt: nowTs()
  };
}

function recordProjectSnapshot(p, note) {
  if (!Array.isArray(p.history)) p.history = [];
  p.history.unshift({
    ver: p.version,
    note: note || `更新至 v${p.version}`,
    time: fmtListTime(nowTs()),
    accentColor: p.accentColor,
    addons: cloneObj(p.addons),
    title: p.title
  });
  if (p.history.length > 12) p.history.length = 12;
}

/* ================= 状态与持久化 ================= */
state.projects = [];
state.activeProjectId = "";
state.clawdChatOpen = false;
state.clawdTyping = false;
state.pjListFilter = "all";
state.pjListKeyword = "";
state.pjWbTab = "chat"; // chat | preview | code | settings
state.pjSelectedFile = "";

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
      if (Array.isArray(arr) && arr.length) {
        state.projects = arr.map(p => {
          if (!p.addons) p.addons = { statsBar: false, searchFilter: false, shareBtn: false, exportBtn: true };
          if (!Array.isArray(p.history)) p.history = [];
          if (!p.runtime) p.runtime = makeRuntime(p.title);
          return p;
        });
        return;
      }
    }
  } catch (_) {}

  // 首次打开：内置 3 个不同阶段的真实可用示例项目
  const demoComment = createProject("班级期末评语批量生成器", "comment");
  demoComment.projectId = "p7m2x9qva4r";
  demoComment.stage = "built";
  demoComment.version = 2;
  demoComment.publishedVersion = 2;
  demoComment.visits = 148;
  demoComment.addons.statsBar = true;
  demoComment.addons.shareBtn = true;
  demoComment.updatedAt = nowTs() - 3600 * 1000 * 5;
  demoComment.history = [
    { ver: 2, note: "增加顶部统计栏与分享按钮", time: fmtListTime(nowTs() - 3600 * 1000 * 5), accentColor: "#0B5E42", addons: cloneObj(demoComment.addons), title: demoComment.title },
    { ver: 1, note: "首次生成评语批量生成器", time: fmtListTime(nowTs() - 3600 * 1000 * 8), accentColor: "#0B5E42", addons: { statsBar: false, searchFilter: false, shareBtn: false, exportBtn: true }, title: demoComment.title }
  ];
  demoComment.messages = [
    { role: "user", text: "帮我做一个班级期末评语批量生成器，选几个闪光点和语气就能生成不重样的评语" },
    { role: "ai", text: "好的。我整理的小工具功能清单如下，确认没问题我就开始做：", kind: "spec" },
    { role: "user", text: "可以，开始做吧" },
    { role: "ai", text: "第一版做好了，你可以直接在下方试用生成评语。", kind: "preview", ver: 1 },
    { role: "user", text: "顶部加统计数字，右上角加分享按钮" },
    { role: "ai", text: "已升级至 v2，顶部展示已生成人数与标签统计，右上角可直接分享给同事。", kind: "preview", ver: 2 },
    { role: "ai", text: "已发布上线，任何人打开这个地址就能用：", kind: "published", ver: 2 }
  ];

  const demoPortal = createProject("客户预约与订单看板", "portal");
  demoPortal.projectId = "p8k4m2xva6q";
  demoPortal.stage = "built";
  demoPortal.version = 2;
  demoPortal.publishedVersion = 2;
  demoPortal.accentColor = "#C85A1B";
  demoPortal.visits = 86;
  demoPortal.addons.statsBar = true;
  demoPortal.addons.searchFilter = true;
  demoPortal.updatedAt = nowTs() - 3600 * 1000 * 26;
  demoPortal.history = [
    { ver: 2, note: "增加搜索框与顶部统计栏", time: "昨天", accentColor: "#C85A1B", addons: cloneObj(demoPortal.addons), title: demoPortal.title },
    { ver: 1, note: "首次生成客户预约看板", time: "昨天", accentColor: "#0B5E42", addons: { statsBar: false, searchFilter: false, shareBtn: false, exportBtn: true }, title: demoPortal.title }
  ];
  demoPortal.messages = [
    { role: "user", text: "做一个客户预约与订单看板，能看订单、改状态、新增预约" },
    { role: "ai", text: "好的。我理解的需求如下，没问题我就开始做：", kind: "spec" },
    { role: "user", text: "可以，开始吧" },
    { role: "ai", text: "第一版做好了，你可以直接在下面点一点试试。", kind: "preview", ver: 1 },
    { role: "user", text: "顶部加统计数字，加搜索框，主题换成橙色" },
    { role: "ai", text: "改好了，现在支持关键字筛选，顶部实时统计总单数和已交付。", kind: "preview", ver: 2 },
    { role: "ai", text: "已发布上线，任何人打开这个地址就能用：", kind: "published", ver: 2 }
  ];

  const demoCamp = createProject("露营装备打包清单", "camping");
  demoCamp.updatedAt = nowTs() - 3600 * 1000 * 2;
  demoCamp.messages = [
    { role: "user", text: "想做个露营装备打包清单，几个朋友一起勾" },
    { role: "ai", text: clarifyText(demoCamp.title) }
  ];
  state.projects = [demoCamp, demoComment, demoPortal];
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
  }, delay || 620);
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
          "班级期末评语批量生成器",
          "错题举一反三练习卡",
          "打工人周报一键整理器"
        ]
      }], 480);
      return;
    }
    if (!/按你的理解/.test(t)) {
      const detected = detectClawdPresetFromText(t);
      if (p.presetKey === "custom" && detected !== "custom") {
        p.presetKey = detected;
        p.spec = CLAWD_STARTER_PRESETS[detected].spec.slice();
      }
      if (/登录|账号/.test(t)) p.spec.push("登录：微信一键登录");
      if (/团队|同事|朋友|多人|一起|共享|班级|家长/.test(t)) p.spec.push("多人：发微信群后大家打开链接就能用");
      if (/客户/.test(t)) p.spec.push("对外：打开链接即可查看，无需下载安装");
      if (!/登录|账号|团队|同事|朋友|多人|一起|共享|班级|家长|客户/.test(t)) p.spec.push("补充要求：" + t.slice(0, 26));
    }
    p.stage = "confirm";
    aiReply(p, [{ role: "ai", text: "明白了。我整理的小工具功能清单如下，确认没问题我就开始做：", kind: "spec" }]);
    return;
  }

  if (p.stage === "confirm") {
    if (/开始|可以|没问题|好|行|做吧|ok/i.test(t)) {
      buildProject(p);
    } else {
      p.spec.push("补充要求：" + t.slice(0, 26));
      aiReply(p, [{ role: "ai", text: "已加进清单，现在是这样：", kind: "spec" }]);
    }
    return;
  }

  applyChange(p, t);
}

function buildProject(p, simulateFail) {
  const preset = CLAWD_STARTER_PRESETS[p.presetKey] || CLAWD_STARTER_PRESETS.custom;
  const files = preset.files;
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
      recordProjectSnapshot(p, "首次生成可运行版本");
      if (typeof window.consumeProjectQuota === "function") window.consumeProjectQuota();
      pushMsg(p, { role: "ai", text: "第一版做好了！下面可以直接交互试用，也可以切到顶部「预览 / 代码 / 版本与设置」查看完整页面和源码。", kind: "preview", ver: p.version });
      saveProjects();
      renderProjectChat();
      renderProjectList();
    }, 800);
  }, 420);
}

function applyChange(p, t) {
  let reply = "";
  let note = "";
  if (/统计|数字|汇总/.test(t)) {
    p.addons.statsBar = true;
    reply = "加好了，顶部现在有一排实时统计数字，操作数据时会自动刷新。";
    note = "增加顶部实时统计栏";
  } else if (/搜索|筛选|查找/.test(t)) {
    p.addons.searchFilter = true;
    reply = "加好了，列表上方出现了一个搜索框，输入关键字即可实时过滤。";
    note = "增加关键字搜索筛选";
  } else if (/分享|转发|海报/.test(t)) {
    p.addons.shareBtn = true;
    reply = "加好了，右上角多了一个「分享」按钮，方便直接发微信群。";
    note = "增加微信分享入口";
  } else if (/导出|复制/.test(t)) {
    p.addons.exportBtn = true;
    reply = "加好了，底部提供了一键复制/导出汇总文本按钮。";
    note = "开启一键导出功能";
  } else if (/橙/.test(t)) {
    p.accentColor = "#C85A1B";
    reply = "主题色已切换为琥珀橙。";
    note = "主题色切换为琥珀橙";
  } else if (/蓝|青/.test(t)) {
    p.accentColor = "#0B7294";
    reply = "主题色已切换为深海蓝。";
    note = "主题色切换为深海蓝";
  } else if (/黑|深|灰/.test(t)) {
    p.accentColor = "#1E293B";
    reply = "主题色已切换为石墨灰。";
    note = "主题色切换为石墨灰";
  } else if (/红|粉/.test(t)) {
    p.accentColor = "#B4234E";
    reply = "主题色已切换为莓果红。";
    note = "主题色切换为莓果红";
  } else if (/绿/.test(t)) {
    p.accentColor = "#0B5E42";
    reply = "主题色已切换为松石绿。";
    note = "主题色切换为松石绿";
  } else if (/改名|标题改成/.test(t)) {
    const newName = t.replace(/^.*?(改名为|改成|标题改成)/, "").trim().slice(0, 15);
    if (newName) p.title = newName;
    reply = `项目标题已更新为「${p.title}」。`;
    note = `标题更新为 ${p.title}`;
  } else {
    const label = t.slice(0, 18);
    if (p.presetKey === "portal") p.runtime.orders.unshift({ id: "ORD-" + (111 + p.version), name: label, status: "待确认" });
    else if (p.presetKey === "camping") p.runtime.gears.unshift({ text: label, done: false });
    else if (p.presetKey === "order") p.runtime.menu.push({ name: label.slice(0, 8), price: 20, count: 0 });
    else if (p.presetKey === "quote") p.runtime.quoteModules.push({ name: label, price: 1500, days: 2, picked: true });
    else if (p.presetKey === "wrongbook") p.runtime.wrongCards.unshift({ id: "wb_" + Date.now(), subject: "数学", question: label, reason: "由对话补充录入，建议先梳理解题前置条件。", similar: "变式练习：尝试把题干数字替换后再独立求解一遍。", flipped: false, mastered: false });
    else p.runtime.customRecords.unshift({ label, tag: "新加", done: false });
    reply = `已按你的要求「${t.slice(0, 22)}」完成修改并生成新版本。`;
    note = `按对话修改：${t.slice(0, 16)}`;
  }
  aiReply(p, () => {
    p.version += 1;
    recordProjectSnapshot(p, note);
    if (typeof window.consumeProjectQuota === "function") window.consumeProjectQuota();
    return [{ role: "ai", text: reply, kind: "preview", ver: p.version }];
  }, 720);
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
    pushMsg(p, { role: "ai", text: "正在发布上线：", kind: "ops", ops: ["构建静态资源与数据表", "签发 HTTPS 证书", `部署 v${p.version} 到独立域名`] });
    renderProjectChat();
    setTimeout(() => {
      state.clawdTyping = false;
      p.publishedVersion = p.version;
      p.visits = Math.max(1, p.visits || 1);
      pushMsg(p, { role: "ai", text: "已发布上线，任何人打开这个地址就能直接用：", kind: "published", ver: p.version });
      saveProjects();
      renderProjectChat();
      renderProjectList();
      if (typeof renderMeTab === "function") renderMeTab();
    }, 850);
  }, 380);
}

/* ================= 2048 真实四方向合并算法 ================= */
function slideRowLeft(row) {
  const nums = row.filter(v => v > 0);
  let gained = 0;
  for (let i = 0; i < nums.length - 1; i++) {
    if (nums[i] === nums[i + 1]) {
      nums[i] *= 2;
      gained += nums[i];
      nums.splice(i + 1, 1);
    }
  }
  while (nums.length < 4) nums.push(0);
  return { row: nums, gained };
}

function move2048(runtime, dir) {
  const g = runtime.grid2048.slice();
  const next = new Array(16).fill(0);
  let gained = 0;
  let moved = false;

  for (let i = 0; i < 4; i++) {
    let line = [];
    for (let j = 0; j < 4; j++) {
      if (dir === "left") line.push(g[i * 4 + j]);
      else if (dir === "right") line.push(g[i * 4 + (3 - j)]);
      else if (dir === "up") line.push(g[j * 4 + i]);
      else if (dir === "down") line.push(g[(3 - j) * 4 + i]);
    }
    const res = slideRowLeft(line);
    gained += res.gained;
    for (let j = 0; j < 4; j++) {
      const idx = dir === "left" ? i * 4 + j : dir === "right" ? i * 4 + (3 - j) : dir === "up" ? j * 4 + i : (3 - j) * 4 + i;
      next[idx] = res.row[j];
      if (next[idx] !== g[idx]) moved = true;
    }
  }

  if (moved) {
    const empties = [];
    next.forEach((v, idx) => { if (v === 0) empties.push(idx); });
    if (empties.length) {
      const pick = empties[Math.floor(Math.random() * empties.length)];
      next[pick] = Math.random() < 0.85 ? 2 : 4;
    }
    runtime.grid2048 = next;
    runtime.score2048 += gained;
    runtime.best2048 = Math.max(runtime.best2048 || 0, runtime.score2048);
  }
  return moved;
}

/* ================= 文本导出汇总 ================= */
function buildProjectExportText(p) {
  const rt = p.runtime || {};
  if (p.presetKey === "comment") {
    return (rt.commentRecords || []).map((r, i) => `${i + 1}. 【${r.name}】(${r.tone})\n${r.text}`).join("\n\n") || "暂无已生成评语";
  }
  if (p.presetKey === "wrongbook") {
    return (rt.wrongCards || []).map((c, i) => `${i + 1}. [${c.subject}] ${c.question}\n错因：${c.reason}\n变式：${c.similar}`).join("\n\n");
  }
  if (p.presetKey === "weekly") {
    return rt.weeklyOutput || generateWeeklyText(rt);
  }
  if (p.presetKey === "portal") {
    return `【${p.title}】\n` + (rt.orders || []).map(o => `- ${o.id} ${o.name} [${o.status}]`).join("\n");
  }
  if (p.presetKey === "order") {
    const picked = (rt.menu || []).filter(m => m.count > 0);
    const total = picked.reduce((s, m) => s + m.count * m.price, 0);
    return `【${p.title}】\n` + picked.map(m => `- ${m.name} x${m.count} (¥${m.price * m.count})`).join("\n") + `\n合计：¥${total}`;
  }
  if (p.presetKey === "quote") {
    const picked = (rt.quoteModules || []).filter(m => m.picked);
    const rawFee = picked.reduce((s, m) => s + m.price, 0);
    const fee = Math.round(rawFee * ((rt.quoteDiscount || 100) / 100));
    const days = picked.reduce((s, m) => s + m.days, 0);
    return `【${p.title}】\n` + picked.map(m => `- ${m.name}：¥${m.price} (${m.days}天)`).join("\n") + `\n折扣：${rt.quoteDiscount || 100}%\n总计：¥${fee} / ${days} 个工作日`;
  }
  if (p.presetKey === "camping") {
    return `【${p.title}】\n` + (rt.gears || []).map(g => `${g.done ? "[✓]" : "[ ]"} ${g.text}`).join("\n");
  }
  return `【${p.title}】\n` + (rt.customRecords || []).map(r => `${r.done ? "[✓]" : "[ ]"} ${r.label} (${r.tag})`).join("\n");
}

function generateWeeklyText(rt) {
  const doneLines = String(rt.weeklyDone || "").split("\n").map(s => s.trim()).filter(Boolean);
  const doingLines = String(rt.weeklyDoing || "").split("\n").map(s => s.trim()).filter(Boolean);
  const nextLines = String(rt.weeklyNext || "").split("\n").map(s => s.trim()).filter(Boolean);
  const style = rt.weeklyStyle || "结果导向";
  const header = style === "数据复盘"
    ? "【本周工作数据复盘】"
    : style === "简洁要点"
      ? "【本周简报】"
      : "【本周核心成果与推进周报】";
  const parts = [header];
  if (doneLines.length) parts.push("\n一、本周已完成\n" + doneLines.map((l, i) => `${i + 1}. ${l}`).join("\n"));
  if (doingLines.length) parts.push("\n二、进行中事项\n" + doingLines.map(l => `- ${l}`).join("\n"));
  if (nextLines.length) parts.push("\n三、下周重点计划\n" + nextLines.map(l => `- ${l}`).join("\n"));
  return parts.join("\n");
}

function generateCommentSentence(draft) {
  const name = (draft.studentName || "同学").trim();
  const s = (draft.strengths && draft.strengths.length) ? draft.strengths : ["踏实认真", "乐于助人"];
  const imp = (draft.improve || "主动表达").trim();
  const tone = draft.tone || "温暖鼓励";
  if (tone === "严谨细致") {
    return `${name}同学本学期整体表现稳健，在学习与集体事务中展现出${s.join("、")}等良好素养。建议下阶段针对「${imp}」制定清晰小目标，持续打磨细节，稳步迈向更高台阶。`;
  }
  if (tone === "活泼亲切") {
    return `亲爱的${name}，这学期的你就像班里的小太阳！${s.join("又")}，老师和小伙伴都很喜欢和你一起合作。下学期如果在「${imp}」上再多迈出一小步，你一定会收获大大的惊喜哦！`;
  }
  return `${name}这学期成长非常令人欣喜，不仅${s.join("、")}，对待每一项小任务都充满热情。如果今后在「${imp}」方面多给自己一点信心与练习，相信你会绽放出更耀眼的光芒！`;
}

/* ================= 预览里的示例应用（8 大真实可交互模板） ================= */
function buildInteractiveMiniAppHtml(sess, isExpanded) {
  const col = sess.accentColor || "#0B5E42";
  const kw = (sess.runtime.searchKeyword || "").trim().toLowerCase();
  const topRight = sess.addons.shareBtn
    ? `<button class="mini-tag" data-clawd-share-app="${esc(sess.projectId)}" type="button" style="padding:2px 8px;font-size:10px;color:${col};border-color:${col};">分享</button>`
    : "";
  const searchHtml = sess.addons.searchFilter
    ? `<input type="text" id="${isExpanded ? "clawdFullSearchInp" : "clawdMiniSearchInp"}" value="${esc(sess.runtime.searchKeyword)}" placeholder="输入关键字筛选..." class="pj-app-input" style="margin-bottom:7px;" />`
    : "";
  let body = "";

  if (sess.presetKey === "comment") {
    const rt = sess.runtime;
    const d = rt.commentDraft;
    const allStrengths = ["逻辑清晰", "乐于助人", "书写工整", "课堂活跃", "自律专注", "富有创意"];
    const tones = ["温暖鼓励", "严谨细致", "活泼亲切"];
    const records = (rt.commentRecords || []).filter(r => !kw || r.name.toLowerCase().includes(kw) || r.text.toLowerCase().includes(kw));
    const stats = sess.addons.statsBar ? `
      <div class="pj-app-stats">
        <div><span>已生成</span><strong style="color:${col};">${rt.commentRecords.length} 人</strong></div>
        <div><span>当前语气</span><strong style="color:${col};">${esc(d.tone)}</strong></div>
        <div><span>闪光标签</span><strong style="color:${col};">${d.strengths.length} 个</strong></div>
      </div>` : "";
    body = `${stats}${searchHtml}
      <div class="pj-app-form-card">
        <div class="pj-app-field-row">
          <input type="text" class="pj-app-input" data-cm-name-inp="1" value="${esc(d.studentName)}" placeholder="输入学生姓名" />
          <select class="pj-app-select" data-cm-tone-sel="1">
            ${tones.map(t => `<option value="${esc(t)}" ${d.tone === t ? "selected" : ""}>${esc(t)}</option>`).join("")}
          </select>
        </div>
        <div class="pj-app-tag-row">
          ${allStrengths.map(tag => {
            const on = d.strengths.includes(tag);
            return `<button type="button" class="pj-app-tag ${on ? "on" : ""}" style="${on ? `background:${col};border-color:${col};color:#fff;` : ""}" data-cm-toggle-tag="${esc(tag)}">${esc(tag)}</button>`;
          }).join("")}
        </div>
        <input type="text" class="pj-app-input" data-cm-improve-inp="1" value="${esc(d.improve)}" placeholder="成长小建议（选填）" />
        <button type="button" class="pj-app-btn" style="background:${col};" data-cm-gen="1">✨ 生成专属评语并加入列表</button>
      </div>
      <div class="pj-app-list">
        ${records.slice(0, isExpanded ? 10 : 2).map((r, i) => `
          <div class="pj-app-item-col">
            <div class="pj-app-item-head">
              <strong>${esc(r.name)} <em class="pj-app-pill">${esc(r.tone)}</em></strong>
              <button type="button" class="pj-app-link-btn" style="color:${col};" data-cm-copy="${i}">复制</button>
            </div>
            <p class="pj-app-item-text">${esc(r.text)}</p>
          </div>
        `).join("")}
      </div>`;
  } else if (sess.presetKey === "wrongbook") {
    const rt = sess.runtime;
    const subjects = ["全部", "数学", "英语", "物理"];
    const all = rt.wrongCards || [];
    const mastered = all.filter(c => c.mastered).length;
    const list = all.filter(c => (rt.wrongSubject === "全部" || c.subject === rt.wrongSubject) && (!kw || (c.question + c.reason).toLowerCase().includes(kw)));
    const stats = sess.addons.statsBar ? `
      <div class="pj-app-stats">
        <div><span>错题总数</span><strong style="color:${col};">${all.length}</strong></div>
        <div><span>已掌握</span><strong style="color:${col};">${mastered}</strong></div>
        <div><span>待巩固</span><strong style="color:${col};">${all.length - mastered}</strong></div>
      </div>` : "";
    body = `${stats}${searchHtml}
      <div class="pj-app-tag-row" style="margin-bottom:6px;">
        ${subjects.map(sub => {
          const on = rt.wrongSubject === sub;
          return `<button type="button" class="pj-app-tag ${on ? "on" : ""}" style="${on ? `background:${col};border-color:${col};color:#fff;` : ""}" data-wb-sub="${esc(sub)}">${esc(sub)}</button>`;
        }).join("")}
      </div>
      <div class="pj-app-list">
        ${list.slice(0, isExpanded ? 8 : 2).map(c => `
          <div class="pj-app-item-col" style="border-left:3px solid ${c.mastered ? "#10B981" : col};">
            <div class="pj-app-item-head">
              <strong>[${esc(c.subject)}] ${c.mastered ? "✓ 已掌握" : "待巩固"}</strong>
              <div style="display:flex;gap:8px;">
                <button type="button" class="pj-app-link-btn" style="color:${col};" data-wb-flip="${esc(c.id)}">${c.flipped ? "收起解析" : "翻转看解析"}</button>
                <button type="button" class="pj-app-link-btn" data-wb-master="${esc(c.id)}">${c.mastered ? "再练" : "标已会"}</button>
              </div>
            </div>
            <p class="pj-app-item-text">${esc(c.question)}</p>
            ${c.flipped ? `
              <div class="pj-wb-flip-box">
                <div><b>错因诊断：</b>${esc(c.reason)}</div>
                <div style="margin-top:4px;color:${col};"><b>举一反三：</b>${esc(c.similar)}</div>
              </div>
            ` : ""}
          </div>
        `).join("")}
      </div>
      <div class="pj-app-inline-add">
        <input type="text" class="pj-app-input" data-wb-new-inp="1" placeholder="录入一道新错题..." />
        <button type="button" class="pj-app-btn-sm" style="background:${col};" data-wb-add="1">+ 录入</button>
      </div>`;
  } else if (sess.presetKey === "weekly") {
    const rt = sess.runtime;
    const styles = ["结果导向", "数据复盘", "简洁要点"];
    const output = rt.weeklyOutput || generateWeeklyText(rt);
    body = `
      <div class="pj-app-tag-row" style="margin-bottom:6px;">
        ${styles.map(st => {
          const on = rt.weeklyStyle === st;
          return `<button type="button" class="pj-app-tag ${on ? "on" : ""}" style="${on ? `background:${col};border-color:${col};color:#fff;` : ""}" data-wk-style="${esc(st)}">${esc(st)}</button>`;
        }).join("")}
      </div>
      <div class="pj-app-form-card">
        <label class="pj-app-lbl">本周已完成（每行一条）</label>
        <textarea class="pj-app-textarea" rows="2" data-wk-field="weeklyDone">${esc(rt.weeklyDone)}</textarea>
        <label class="pj-app-lbl">下周重点计划</label>
        <input type="text" class="pj-app-input" data-wk-field="weeklyNext" value="${esc(rt.weeklyNext)}" />
        <button type="button" class="pj-app-btn" style="background:${col};" data-wk-gen="1">⚡ 一键整理并复制周报</button>
      </div>
      <pre class="pj-wk-preview">${esc(output)}</pre>`;
  } else if (sess.presetKey === "portal") {
    const all = sess.runtime.orders;
    const orders = all.filter(o => !kw || o.name.toLowerCase().includes(kw));
    const done = all.filter(o => o.status === "已交付").length;
    const stats = sess.addons.statsBar ? `
      <div class="pj-app-stats">
        <div><span>总单数</span><strong style="color:${col};">${all.length}</strong></div>
        <div><span>跟进中</span><strong style="color:${col};">${all.length - done}</strong></div>
        <div><span>已交付</span><strong style="color:${col};">${done}</strong></div>
      </div>` : "";
    body = `${stats}${searchHtml}
      <div class="pj-app-list">
        ${orders.slice(0, isExpanded ? 10 : 3).map(o => {
          const realIdx = all.indexOf(o);
          const isDone = o.status === "已交付";
          return `<div class="pj-app-row-item">
            <span class="pj-app-row-label">${esc(o.name)}</span>
            <button type="button" data-clawd-cycle-order="${realIdx}" class="pj-app-status-btn" style="background:${isDone ? "#E7F5EE" : "#FDF1E7"};color:${isDone ? "#0B5E42" : "#C85A1B"};">${esc(o.status)}</button>
          </div>`;
        }).join("")}
      </div>
      <div class="pj-app-inline-add">
        <input type="text" class="pj-app-input" data-order-new-inp="1" placeholder="输入客户名 · 预约事项..." />
        <button type="button" class="pj-app-btn-sm" style="background:${col};" data-clawd-add-order="1">+ 新增</button>
      </div>`;
  } else if (sess.presetKey === "game2048") {
    const rt = sess.runtime;
    body = `
      <div class="pj-g2048-wrap">
        <div class="pj-g2048-board">
          ${rt.grid2048.map(v => `<div class="pj-g2048-cell" style="background:${v === 0 ? "#F8FAFC" : v <= 4 ? "#FEF3C7" : v <= 16 ? "#FDE68A" : v <= 64 ? "#A7F3D0" : "#6EE7B7"};color:${v >= 64 ? "#064E3B" : "#1E293B"};">${v || ""}</div>`).join("")}
        </div>
        <div class="pj-g2048-ctrl">
          <div class="pj-g2048-scores">
            <div><span>得分</span><strong style="color:${col};">${rt.score2048}</strong></div>
            <div><span>最高</span><strong>${rt.best2048 || rt.score2048}</strong></div>
          </div>
          <div class="pj-g2048-dpad">
            <button type="button" data-clawd-dir-2048="up" style="grid-column:2;">↑</button>
            <button type="button" data-clawd-dir-2048="left" style="grid-column:1;grid-row:2;">←</button>
            <button type="button" data-clawd-dir-2048="down" style="grid-column:2;grid-row:2;">↓</button>
            <button type="button" data-clawd-dir-2048="right" style="grid-column:3;grid-row:2;">→</button>
          </div>
          <button type="button" class="pj-app-btn-outline" data-clawd-step-2048="reset">重新开局</button>
        </div>
      </div>`;
  } else if (sess.presetKey === "camping") {
    const all = sess.runtime.gears;
    const packed = all.filter(g => g.done).length;
    const pct = Math.round((packed / Math.max(1, all.length)) * 100);
    body = `${searchHtml}
      <div style="display:flex;justify-content:space-between;font-size:10.5px;margin-bottom:3px;"><span style="color:var(--ink-2);">打包进度 ${packed}/${all.length}</span><strong style="color:${col};">${pct}%</strong></div>
      <div style="height:5px;background:#E2E8F0;border-radius:99px;overflow:hidden;margin-bottom:7px;"><div style="height:100%;width:${pct}%;background:${col};transition:width 0.2s;"></div></div>
      <div class="pj-app-list">
        ${all.map((g, i) => ({ g, i })).filter(x => !kw || x.g.text.toLowerCase().includes(kw)).slice(0, isExpanded ? 12 : 4).map(({ g, i }) => `
          <button type="button" data-clawd-toggle-gear="${i}" class="pj-app-check-item" style="color:${g.done ? col : "var(--ink-1)"};text-decoration:${g.done ? "line-through" : "none"};">${g.done ? "✓" : "○"} ${esc(g.text)}</button>`).join("")}
      </div>
      <div class="pj-app-inline-add">
        <input type="text" class="pj-app-input" data-gear-new-inp="1" placeholder="补充一件新装备..." />
        <button type="button" class="pj-app-btn-sm" style="background:${col};" data-gear-add="1">+ 添加</button>
      </div>`;
  } else if (sess.presetKey === "order") {
    const menu = sess.runtime.menu || [];
    const cups = menu.reduce((s, m) => s + m.count, 0);
    const total = menu.reduce((s, m) => s + m.count * m.price, 0);
    body = `${searchHtml}
      <div class="pj-app-summary-bar">
        <div><span>已点 ${cups} 份</span><strong style="color:${col};">¥ ${total}</strong></div>
        <span style="font-size:10.5px;color:var(--ink-3);">今天 15:00 截单</span>
      </div>
      <div class="pj-app-list">
        ${menu.map((m, i) => ({ m, i })).filter(x => !kw || x.m.name.toLowerCase().includes(kw)).map(({ m, i }) => `
          <div class="pj-app-row-item">
            <span class="pj-app-row-label">${esc(m.name)} <em style="font-style:normal;color:var(--ink-3);">¥${m.price}</em></span>
            <span style="display:flex;align-items:center;gap:6px;">
              <button type="button" data-clawd-menu-sub="${i}" class="pj-app-stepper">−</button>
              <strong style="min-width:14px;text-align:center;font-size:11.5px;">${m.count}</strong>
              <button type="button" data-clawd-menu-add="${i}" class="pj-app-stepper plus" style="background:${col};">+</button>
            </span>
          </div>`).join("")}
      </div>`;
  } else if (sess.presetKey === "quote") {
    const rt = sess.runtime;
    const picked = rt.quoteModules.filter(m => m.picked);
    const rawFee = picked.reduce((s, m) => s + m.price, 0);
    const fee = Math.round(rawFee * ((rt.quoteDiscount || 100) / 100));
    const days = picked.reduce((s, m) => s + m.days, 0);
    body = `
      <div class="pj-app-summary-bar">
        <div><span>预估总报价${rt.quoteDiscount < 100 ? ` (${rt.quoteDiscount / 10}折)` : ""}</span><strong style="color:${col};">¥ ${fee.toLocaleString()}</strong></div>
        <span style="font-size:11px;color:var(--ink-2);">${days} 个工作日</span>
      </div>
      <div class="pj-app-list">
        ${rt.quoteModules.map((m, i) => `
          <button type="button" data-clawd-toggle-quote="${i}" class="pj-app-row-item" style="border:1px solid ${m.picked ? col : "var(--line)"};background:#fff;cursor:pointer;">
            <span>${m.picked ? "✓" : "○"} ${esc(m.name)} (${m.days}天)</span><strong style="color:${col};">¥${m.price}</strong>
          </button>`).join("")}
      </div>`;
  } else {
    const all = sess.runtime.customRecords;
    body = `${searchHtml}
      <div class="pj-app-list">
        ${all.map((r, i) => ({ r, i })).filter(x => !kw || x.r.label.toLowerCase().includes(kw)).map(({ r, i }) => `
          <button type="button" data-clawd-toggle-custom="${i}" class="pj-app-row-item" style="cursor:pointer;">
            <span class="pj-app-row-label">${r.done ? "✓" : "○"} ${esc(r.label)}</span><span style="color:${col};font-size:10px;">${esc(r.tag)}</span>
          </button>`).join("")}
      </div>
      <div class="pj-app-inline-add">
        <input type="text" class="pj-app-input" data-custom-new-inp="1" placeholder="输入新条目名称..." />
        <button type="button" class="pj-app-btn-sm" style="background:${col};" data-clawd-add-custom="1">+ 新增</button>
      </div>`;
  }

  return `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
      <strong style="font-size:12.5px;color:var(--ink-1);">${esc(sess.title)}</strong>
      <div style="display:flex;align-items:center;gap:6px;">
        ${sess.addons.exportBtn ? `<button class="mini-tag" data-clawd-export-app="${esc(sess.projectId)}" type="button" style="padding:2px 8px;font-size:10px;">导出文本</button>` : ""}
        ${topRight}
      </div>
    </div>
    ${body}
    <div class="ai-gen-watermark" style="margin-top:8px;">小工具界面与示例数据由 AI 生成，可直接在预览区真实体验</div>`;
}

/* ================= 渲染：项目列表 + 精选模板 ================= */
function renderProjectList() {
  const list = document.getElementById("pjList");
  const countEl = document.getElementById("pjCount");
  const hints = document.getElementById("pjStarterHints");
  const tplGrid = document.getElementById("pjTplGrid");

  if (hints) {
    const curRole = typeof window.getIntroRole === "function" ? window.getIntroRole() : "teacher";
    const ideas = ROLE_STARTER_MAP[curRole] || STARTER_IDEAS;
    hints.innerHTML = ideas.map(s => `<button class="pj-hint" type="button" data-pj-idea="${esc(s)}">${esc(s)}</button>`).join("");
  }

  if (tplGrid) {
    tplGrid.innerHTML = FEATURED_TEMPLATES.map(t => `
      <button class="pj-tpl-card" type="button" data-pj-use-tpl="${esc(t.key)}" data-pj-tpl-title="${esc(t.title)}" data-pj-tpl-color="${esc(t.color)}">
        <div class="pj-tpl-top">
          <span class="pj-tpl-dot" style="background:${t.color};">${esc(t.title.slice(0, 1))}</span>
          <span class="pj-tpl-tag">${esc(t.tag)}</span>
        </div>
        <strong>${esc(t.title)}</strong>
        <p>${esc(t.desc)}</p>
        <span class="pj-tpl-cta" style="color:${t.color};">一键复刻试玩 ›</span>
      </button>
    `).join("");
  }

  // 同步筛选胶囊高亮
  document.querySelectorAll("#pjFilterPills .pj-filter-pill").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.pjFilter === state.pjListFilter);
  });

  if (!list) return;
  const kw = String(state.pjListKeyword || "").trim().toLowerCase();
  const filtered = state.projects
    .slice()
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .filter(p => {
      if (state.pjListFilter === "live" && !(p.publishedVersion > 0)) return false;
      if (state.pjListFilter === "built" && !(p.stage === "built" && p.publishedVersion === 0)) return false;
      if (state.pjListFilter === "draft" && p.stage === "built") return false;
      if (kw && !p.title.toLowerCase().includes(kw)) return false;
      return true;
    });

  if (countEl) countEl.textContent = `${filtered.length}/${state.projects.length} 个`;
  if (!state.projects.length) {
    list.innerHTML = `
      <div class="empty-state-card">
        <strong>还没有做过小工具</strong>
        <p>不用懂代码，点一下下方精选模板或直接用大白话说需求，10 秒就能做出你的第一个网页小工具。</p>
        <div class="empty-state-actions">
          <button class="me-mini-btn primary" type="button" data-pj-quick-start="班级期末评语批量生成器">试做：期末评语小工具</button>
          <button class="me-mini-btn" type="button" data-pj-quick-start="错题举一反三练习卡">试做：错题练习卡</button>
        </div>
      </div>`;
    return;
  }
  if (!filtered.length) {
    list.innerHTML = `<div class="pj-empty">没有找到符合条件的小工具，换个关键词或筛选条件试试</div>`;
    return;
  }
  list.innerHTML = filtered.map(p => {
    const last = [...p.messages].reverse().find(m => m.text) || { text: "" };
    const lastText = last.kind === "published" ? `已上线 v${p.publishedVersion}` : last.kind === "preview" ? `预览 v${last.ver}` : last.text.split("\n")[0];
    const live = p.publishedVersion > 0;
    const status = live
      ? `<span class="pj-status live">已上线</span>`
      : p.stage === "built" ? `<span class="pj-status">待发布</span>` : `<span class="pj-status draft">聊需求中</span>`;
    return `
      <div class="pj-row-wrap">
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
        </button>
      </div>`;
  }).join("");
}

/* ================= 源码生成引擎（代码 Tab） ================= */
function generateProjectSourceFiles(p) {
  const preset = CLAWD_STARTER_PRESETS[p.presetKey] || CLAWD_STARTER_PRESETS.custom;
  const files = preset.files;
  const mainFile = files[0];
  const storeFile = files[1] || "src/store.ts";
  const styleOrApi = files[2] || "src/styles.css";

  const map = {};
  map[mainFile] = `// ${p.title} · 自动生成主组件 (v${Math.max(1, p.version)})\nimport React, { useState } from "react";\nimport { useProjectStore } from "./${storeFile.replace(/^src\//, "").replace(/\.ts$/, "")}";\n\nexport default function App() {\n  const { items, stats, addItem, toggleItem } = useProjectStore();\n  const [keyword, setKeyword] = useState("");\n  const themeColor = "${p.accentColor}";\n\n  return (\n    <main className="app-shell" style={{ "--accent": themeColor } as React.CSSProperties}>\n      <header className="app-head">\n        <h1>${p.title}</h1>\n        ${p.addons.shareBtn ? `<button onClick={() => navigator.share?.({ title: "${p.title}" })}>分享给好友</button>` : "{/* 可在设置中开启分享按钮 */}"}\n      </header>\n      ${p.addons.statsBar ? `<section className="stats-bar">{/* 实时统计模块已开启 */}</section>` : ""}\n      ${p.addons.searchFilter ? `<input value={keyword} onChange={e => setKeyword(e.target.value)} placeholder="搜索..." />` : ""}\n      <section className="content-board">\n        {/* 模板引擎: ${p.presetKey} | 条目渲染与交互状态绑定 */}\n      </section>\n    </main>\n  );\n}`;

  map[storeFile] = `// ${p.title} · 数据状态与本地持久化\nexport interface ProjectConfig {\n  projectId: string;\n  preset: "${p.presetKey}";\n  version: number;\n  accentColor: string;\n  addons: {\n    statsBar: boolean;\n    searchFilter: boolean;\n    shareBtn: boolean;\n    exportBtn: boolean;\n  };\n}\n\nexport const INITIAL_CONFIG: ProjectConfig = ${JSON.stringify({
    projectId: p.projectId,
    preset: p.presetKey,
    version: Math.max(1, p.version),
    accentColor: p.accentColor,
    addons: p.addons
  }, null, 2)};`;

  map[styleOrApi] = styleOrApi.endsWith(".css")
    ? `/* ${p.title} · 主题变量与卡片规范 */\n:root {\n  --brand-accent: ${p.accentColor};\n  --surface-card: #ffffff;\n  --radius-md: 12px;\n}\n.app-shell {\n  max-width: 480px;\n  margin: 0 auto;\n  padding: 16px;\n}`
    : `// ${p.title} · 云端 Serverless 接口\nexport async function POST(req: Request) {\n  const payload = await req.json();\n  return Response.json({\n    ok: true,\n    projectId: "${p.projectId}",\n    version: ${Math.max(1, p.version)},\n    syncedAt: new Date().toISOString(),\n    data: payload\n  });\n}`;

  map["clawd.config.json"] = JSON.stringify({
    name: p.title,
    projectId: p.projectId,
    domain: getClawdPublicUrl(p.projectId),
    stage: p.stage,
    version: p.version,
    publishedVersion: p.publishedVersion,
    runtime: "edge-sandbox-v2"
  }, null, 2);

  return map;
}

/* ================= 渲染：四段式工作台 ================= */
function renderMsgText(t) {
  return esc(t).replace(/\n/g, "<br/>");
}

function renderWorkbenchPreviewPane(p) {
  const pane = document.getElementById("pjPanePreview");
  if (!pane) return;
  if (p.stage !== "built") {
    pane.innerHTML = `
      <div class="pj-wb-empty">
        <strong>还没有生成可运行的预览</strong>
        <p>先在「对话」里确认需求清单，或点下方按钮按当前需求直接生成第一版。</p>
        <button type="button" class="pj-app-btn" style="background:${p.accentColor};width:auto;padding:8px 18px;" data-pj-build-now="1">立即生成第一版</button>
      </div>`;
    return;
  }
  const live = p.publishedVersion > 0;
  const url = live ? getClawdPublicUrl(p.projectId) : `preview://v${p.version}.local.clawdrouter.com`;
  pane.innerHTML = `
    <div class="pj-wb-scroll">
      <div class="pj-browser-bar">
        <span class="pj-browser-lock">${live ? "🔒" : "🧪"}</span>
        <span class="pj-browser-url">${esc(url)}</span>
        <span class="pj-browser-ver">v${p.version}</span>
      </div>
      <div class="pj-wb-preview-card" id="clawdWbPreviewBody">
        ${buildInteractiveMiniAppHtml(p, true)}
      </div>
      <div class="pj-wb-preview-actions">
        <button type="button" class="pj-wb-act-btn" data-clawd-export-app="${esc(p.projectId)}">复制应用数据</button>
        <button type="button" class="pj-wb-act-btn" data-pj-reset-runtime="1">重置示例数据</button>
        ${live
          ? `<button type="button" class="pj-wb-act-btn primary" data-clawd-share-app="${esc(p.projectId)}">发给微信好友</button>`
          : `<button type="button" class="pj-wb-act-btn primary" data-pj-publish-now="1">立即发布上线</button>`}
      </div>
    </div>`;
}

function renderWorkbenchCodePane(p) {
  const pane = document.getElementById("pjPaneCode");
  if (!pane) return;
  const filesMap = generateProjectSourceFiles(p);
  const fileNames = Object.keys(filesMap);
  if (!state.pjSelectedFile || !filesMap[state.pjSelectedFile]) state.pjSelectedFile = fileNames[0];
  const curCode = filesMap[state.pjSelectedFile] || "";

  pane.innerHTML = `
    <div class="pj-wb-scroll">
      <div class="pj-code-filebar">
        ${fileNames.map(fn => `<button type="button" class="pj-code-filetab ${fn === state.pjSelectedFile ? "active" : ""}" data-pj-code-file="${esc(fn)}">${esc(fn)}</button>`).join("")}
      </div>
      <div class="pj-code-box">
        <div class="pj-code-box-head">
          <span>${esc(state.pjSelectedFile)}</span>
          <button type="button" class="pj-app-link-btn" data-pj-copy-code="1">复制代码</button>
        </div>
        <pre class="pj-code-pre"><code>${esc(curCode)}</code></pre>
      </div>
      <div class="pj-code-tip">以上源码根据你当前的项目标题、配色方案、功能开关实时同步生成，发布后自动打包部署至独立 HTTPS 二级域名。</div>
    </div>`;
}

function renderWorkbenchSettingsPane(p) {
  const pane = document.getElementById("pjPaneSettings");
  if (!pane) return;
  const live = p.publishedVersion > 0;
  const url = getClawdPublicUrl(p.projectId);
  const history = p.history || [];

  pane.innerHTML = `
    <div class="pj-wb-scroll">
      <section class="pj-set-card">
        <h4>基本配置与主题色</h4>
        <div class="pj-app-inline-add" style="margin-top:6px;">
          <input type="text" class="pj-app-input" id="pjSetTitleInp" value="${esc(p.title)}" placeholder="项目名称" />
          <button type="button" class="pj-app-btn-sm" style="background:${p.accentColor};" data-pj-save-title="1">保存</button>
        </div>
        <div class="pj-color-row">
          ${PJ_ACCENT_PALETTE.map(c => `
            <button type="button" class="pj-color-dot ${p.accentColor === c.color ? "active" : ""}" style="background:${c.color};" title="${esc(c.name)}" data-pj-set-color="${esc(c.color)}"></button>
          `).join("")}
        </div>
      </section>

      <section class="pj-set-card">
        <h4>功能模块开关（实时生效）</h4>
        <div class="pj-toggle-list">
          ${[
            ["statsBar", "顶部实时统计栏", "展示总数、完成度等关键指标"],
            ["searchFilter", "列表搜索筛选框", "支持按关键字快速过滤条目"],
            ["shareBtn", "右上角微信分享按钮", "生成卡片文案一键发群"],
            ["exportBtn", "一键导出汇总文本", "复制整理好的纯文本结果"]
          ].map(([k, title, sub]) => `
            <div class="pj-toggle-row">
              <div><strong>${title}</strong><span>${sub}</span></div>
              <button type="button" class="pj-switch ${p.addons[k] ? "on" : ""}" data-pj-toggle-addon="${k}" aria-pressed="${p.addons[k] ? "true" : "false"}"></button>
            </div>
          `).join("")}
        </div>
      </section>

      <section class="pj-set-card">
        <h4>线上部署与访问概况</h4>
        ${live ? `
          <div class="pj-deploy-url">${esc(url)}</div>
          <div class="pj-app-stats" style="margin-top:8px;">
            <div><span>线上版本</span><strong style="color:${p.accentColor};">v${p.publishedVersion}</strong></div>
            <div><span>累计访问</span><strong>${p.visits || 12} 次</strong></div>
            <div><span>运行状态</span><strong style="color:#0B5E42;">正常</strong></div>
          </div>
          <div style="display:flex;gap:8px;margin-top:10px;">
            ${p.version > p.publishedVersion ? `<button type="button" class="pj-wb-act-btn primary" data-pj-publish-now="1">更新到 v${p.version}</button>` : ""}
            <button type="button" class="pj-wb-act-btn" data-wx-copy-link="${esc(url)}">复制链接</button>
            <button type="button" class="pj-wb-act-btn danger" data-pj-unpublish="1">下线应用</button>
          </div>
        ` : `
          <p style="font-size:11.5px;color:var(--ink-3);margin-top:4px;">当前尚未发布上线，完成预览验证后可一键部署至独立二级域名。</p>
          <button type="button" class="pj-app-btn" style="background:${p.accentColor};margin-top:8px;" data-pj-publish-now="1">立即发布上线</button>
        `}
      </section>

      <section class="pj-set-card">
        <h4>版本历史（支持回滚）</h4>
        ${history.length ? `
          <div class="pj-ver-list">
            ${history.map((h, i) => `
              <div class="pj-ver-row">
                <div>
                  <strong>v${h.ver} · ${esc(h.note)}</strong>
                  <span>${esc(h.time)}</span>
                </div>
                ${i === 0 ? `<span class="pj-status live">当前</span>` : `<button type="button" class="pj-app-link-btn" data-pj-rollback="${i}">回滚</button>`}
              </div>
            `).join("")}
          </div>
        ` : `<p style="font-size:11.5px;color:var(--ink-3);margin-top:4px;">生成第一版后将自动记录每次改版快照。</p>`}
      </section>

      <section class="pj-set-card">
        <h4>项目管理</h4>
        <div style="display:flex;gap:8px;margin-top:6px;">
          <button type="button" class="pj-wb-act-btn" data-pj-duplicate="1">复制为新项目</button>
          <button type="button" class="pj-wb-act-btn danger" data-pj-delete="1">删除此项目</button>
        </div>
      </section>
    </div>`;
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

  // 同步四段式 Tab 状态
  document.querySelectorAll("#pjWbTabs .pj-wb-tab").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.pjWbtab === state.pjWbTab);
  });
  ["chat", "preview", "code", "settings"].forEach(k => {
    const el = document.getElementById("pjPane" + k.charAt(0).toUpperCase() + k.slice(1));
    if (el) el.classList.toggle("active", state.pjWbTab === k);
  });

  if (state.pjWbTab === "preview") renderWorkbenchPreviewPane(p);
  else if (state.pjWbTab === "code") renderWorkbenchCodePane(p);
  else if (state.pjWbTab === "settings") renderWorkbenchSettingsPane(p);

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
             <div class="pj-preview-bar"><span>预览 v${m.ver}</span><button type="button" data-pj-wbtab="preview">进入预览工作台 ›</button></div>
             <div class="pj-preview-body" id="clawdInlinePreviewBody">${buildInteractiveMiniAppHtml(p, false)}</div>
           </div>`
        : `<div class="pj-preview-old">预览 v${m.ver}（已被新版本替代）</div>`;
    } else if (m.kind === "published") {
      const url = getClawdPublicUrl(p.projectId);
      extra = `<div class="pj-published">
          <div class="pj-url">${esc(url)}</div>
          <div class="pj-pub-actions">
            <button type="button" data-clawd-open-full="${esc(p.projectId)}">全屏打开</button>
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
  if (scroller) {
    scroller.innerHTML = msgsHtml + typing;
    scroller.scrollTop = scroller.scrollHeight;
  }

  let chips = [];
  if (p.stage === "clarify") chips = ["按你的理解做", "给团队几个人一起用", "需要微信登录"];
  else if (p.stage === "confirm") chips = ["可以，开始做吧", "再加一个功能"];
  else {
    chips = ["顶部加统计数字", "加一个搜索框", "主题换成橙色", "右上角加分享按钮"];
    if (!live) chips.unshift("发布上线");
    else if (p.version > p.publishedVersion) chips.unshift(`发布更新 v${p.version}`);
  }
  const chipsEl = document.getElementById("pjChatChips");
  if (chipsEl) {
    chipsEl.innerHTML = chips.map(c => `<button type="button" class="pj-chip ${/^发布/.test(c) ? "primary" : ""}" data-pj-chip="${esc(c)}">${esc(c)}</button>`).join("");
  }
}

function openProjectChat(projectId, initialTab) {
  state.activeProjectId = projectId;
  state.clawdChatOpen = true;
  state.pjWbTab = initialTab || "chat";
  state.pjSelectedFile = "";
  state.clawdSession = getActiveProject();
  const wxTitle = document.getElementById("wxNavTitle");
  if (wxTitle) wxTitle.textContent = "造项目";
  renderProjectChat();
  if (state.pjWbTab === "chat") {
    setTimeout(() => { const inp = document.getElementById("pjChatInput"); if (inp) inp.focus(); }, 280);
  }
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
  openProjectChat(p.projectId, "chat");
  renderProjectList();
  aiReply(p, [{ role: "ai", text: clarifyText(p.title) }]);
}

function startProjectFromTemplate(presetKey, title, color) {
  const p = createProject(title, presetKey);
  p.stage = "built";
  p.version = 1;
  p.accentColor = color || "#0B5E42";
  p.addons.statsBar = true;
  p.addons.exportBtn = true;
  recordProjectSnapshot(p, `从模板「${title}」一键创建`);
  p.messages = [
    { role: "user", text: `基于模板创建：${title}` },
    { role: "ai", text: `已为你复刻「${title}」并启动可交互预览。你可以直接试用，也可以切回「对话」随时提出修改意见。`, kind: "preview", ver: 1 }
  ];
  state.projects.unshift(p);
  saveProjects();
  renderProjectList();
  openProjectChat(p.projectId, "preview");
  showToast(`已复刻「${title}」，可直接交互试用`);
}

/* 兼容旧调用 */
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
        <button class="me-mini-btn" data-pj-open="${esc(p.projectId)}" type="button">工作台</button>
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
  if (p.publishedVersion > 0) p.visits = (p.visits || 0) + 1;
  const live = p.publishedVersion > 0;
  const url = live ? getClawdPublicUrl(p.projectId) : `预览环境 v${p.version}（未发布）`;
  state.labOpen = true;
  state.labType = "clawd_preview";
  document.getElementById("labOverlayTitle").textContent = p.title;
  document.getElementById("labOverlayBadge").textContent = live ? `已上线 v${p.publishedVersion}` : `预览 v${p.version}`;
  const render = () => {
    document.getElementById("labOverlayBody").innerHTML = `
      <div class="pj-browser-bar" style="margin-bottom:8px;">
        <span class="pj-browser-lock">${live ? "🔒" : "🧪"}</span>
        <span class="pj-browser-url">${esc(url)}</span>
      </div>
      <div class="card" style="padding:12px;">${buildInteractiveMiniAppHtml(p, true)}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px;">
        <button class="btn-block" style="margin-top:0;background:var(--ink-1);" type="button" data-clawd-export-app="${esc(p.projectId)}">导出应用文本</button>
        ${live
          ? `<button class="btn-block" style="margin-top:0;" type="button" data-clawd-share-app="${esc(p.projectId)}">发给微信好友</button>`
          : `<button class="btn-block" style="margin-top:0;" type="button" data-close-lab-go-chat="${esc(p.projectId)}">去对话发布上线</button>`}
      </div>`;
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

function copyTextWithToast(text, msg) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).catch(() => {});
  }
  showToast(msg || "已复制到剪贴板");
}

function rerenderActivePreview() {
  const p = state.clawdSession || getActiveProject();
  if (!p) return;
  const inline = document.getElementById("clawdInlinePreviewBody");
  if (inline) inline.innerHTML = buildInteractiveMiniAppHtml(p, false);
  const wbBody = document.getElementById("clawdWbPreviewBody");
  if (wbBody) wbBody.innerHTML = buildInteractiveMiniAppHtml(p, true);
  if (state.labOpen && openClawdSubdomainWebview._rerender && /^(已上线|预览)/.test(document.getElementById("labOverlayBadge").textContent || "")) {
    openClawdSubdomainWebview._rerender();
  }
  saveProjects();
}

/* ================= 事件委托 ================= */
document.addEventListener("click", e => {
  if (e.target.closest("[data-jump-clawd-lab]")) { jumpToClawdProjectLab(""); return; }
  if (e.target.id === "launchRealProjectFromPlaybookBtn") {
    const titles = { app: "个人记账小程序", web: "AI 修图收款网站", bot: "24 小时自动客服" };
    jumpToClawdProjectLab(state.customProjName || titles[state.pbProj] || "我的应用");
    return;
  }
  if (e.target.closest("#sideClawdArchBtn")) { openClawdApiArchitectureSheet(); return; }

  // 列表筛选
  const filterBtn = e.target.closest("[data-pj-filter]");
  if (filterBtn) {
    state.pjListFilter = filterBtn.dataset.pjFilter;
    renderProjectList();
    return;
  }

  // 一键复刻模板
  const tplBtn = e.target.closest("[data-pj-use-tpl]");
  if (tplBtn) {
    startProjectFromTemplate(tplBtn.dataset.pjUseTpl, tplBtn.dataset.pjTplTitle, tplBtn.dataset.pjTplColor);
    return;
  }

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
    openProjectChat(openBtn.dataset.pjOpen, "chat");
    return;
  }
  if (e.target.closest("#pjChatBackBtn")) { closeProjectChat(); return; }
  if (e.target.closest("#pjChatPreviewBtn")) { const p = getActiveProject(); if (p) openClawdSubdomainWebview(p.projectId); return; }

  // 工作台四段式 Tab 切换
  const wbTab = e.target.closest("[data-pj-wbtab]");
  if (wbTab) {
    state.pjWbTab = wbTab.dataset.pjWbtab;
    renderProjectChat();
    return;
  }

  // 工作台快捷操作
  if (e.target.closest("[data-pj-build-now]")) {
    const p = getActiveProject();
    if (p) { state.pjWbTab = "chat"; buildProject(p, false); }
    return;
  }
  if (e.target.closest("[data-pj-publish-now]")) {
    const p = getActiveProject();
    if (p) { state.pjWbTab = "chat"; publishProject(p); }
    return;
  }
  if (e.target.closest("[data-pj-reset-runtime]")) {
    const p = getActiveProject();
    if (p) { p.runtime = makeRuntime(p.title); saveProjects(); renderProjectChat(); showToast("已重置示例数据"); }
    return;
  }
  const codeFileBtn = e.target.closest("[data-pj-code-file]");
  if (codeFileBtn) {
    state.pjSelectedFile = codeFileBtn.dataset.pjCodeFile;
    const p = getActiveProject();
    if (p) renderWorkbenchCodePane(p);
    return;
  }
  if (e.target.closest("[data-pj-copy-code]")) {
    const p = getActiveProject();
    if (p) {
      const filesMap = generateProjectSourceFiles(p);
      copyTextWithToast(filesMap[state.pjSelectedFile] || "", `已复制 ${state.pjSelectedFile}`);
    }
    return;
  }
  if (e.target.closest("[data-pj-save-title]")) {
    const p = getActiveProject();
    const inp = document.getElementById("pjSetTitleInp");
    const val = inp ? inp.value.trim() : "";
    if (p && val) {
      p.title = val.slice(0, 16);
      saveProjects();
      renderProjectChat();
      renderProjectList();
      showToast("项目名称已更新");
    }
    return;
  }
  const colorBtn = e.target.closest("[data-pj-set-color]");
  if (colorBtn) {
    const p = getActiveProject();
    if (p) {
      p.accentColor = colorBtn.dataset.pjSetColor;
      saveProjects();
      renderProjectChat();
      renderProjectList();
      showToast("主题色已实时应用");
    }
    return;
  }
  const addonBtn = e.target.closest("[data-pj-toggle-addon]");
  if (addonBtn) {
    const p = getActiveProject();
    const k = addonBtn.dataset.pjToggleAddon;
    if (p && p.addons && k in p.addons) {
      p.addons[k] = !p.addons[k];
      saveProjects();
      renderProjectChat();
      showToast(p.addons[k] ? "功能模块已开启" : "功能模块已关闭");
    }
    return;
  }
  if (e.target.closest("[data-pj-unpublish]")) {
    const p = getActiveProject();
    if (p) {
      p.publishedVersion = 0;
      saveProjects();
      renderProjectChat();
      renderProjectList();
      if (typeof renderMeTab === "function") renderMeTab();
      showToast("应用已下线，外链已停止访问");
    }
    return;
  }
  const rbBtn = e.target.closest("[data-pj-rollback]");
  if (rbBtn) {
    const p = getActiveProject();
    const snap = p && p.history && p.history[Number(rbBtn.dataset.pjRollback)];
    if (p && snap) {
      p.accentColor = snap.accentColor;
      p.addons = cloneObj(snap.addons);
      p.title = snap.title;
      p.version += 1;
      recordProjectSnapshot(p, `回滚至 v${snap.ver}`);
      saveProjects();
      renderProjectChat();
      renderProjectList();
      showToast(`已回滚至 v${snap.ver} 配置并生成 v${p.version}`);
    }
    return;
  }
  if (e.target.closest("[data-pj-duplicate]")) {
    const p = getActiveProject();
    if (p) {
      const copy = cloneObj(p);
      copy.projectId = generateClawdSubdomainId();
      copy.title = (p.title.slice(0, 12) + " 副本");
      copy.publishedVersion = 0;
      copy.updatedAt = nowTs();
      state.projects.unshift(copy);
      saveProjects();
      renderProjectList();
      openProjectChat(copy.projectId, "preview");
      showToast("已复制为新项目");
    }
    return;
  }
  if (e.target.closest("[data-pj-delete]")) {
    const p = getActiveProject();
    if (p) {
      state.projects = state.projects.filter(x => x.projectId !== p.projectId);
      state.activeProjectId = "";
      state.clawdChatOpen = false;
      saveProjects();
      renderProjectChat();
      renderProjectList();
      if (typeof renderMeTab === "function") renderMeTab();
      showToast(`已删除「${p.title}」`);
    }
    return;
  }

  const closeLabGoChat = e.target.closest("[data-close-lab-go-chat]");
  if (closeLabGoChat) {
    if (typeof closeLab === "function") closeLab();
    openProjectChat(closeLabGoChat.dataset.closeLabGoChat, "chat");
    return;
  }

  const chip = e.target.closest("[data-pj-chip]");
  if (chip) { handleUserMessage(chip.dataset.pjChip); return; }
  const tipBtn = e.target.closest("[data-pj-tip]");
  if (tipBtn) { switchPlaybookSubView(tipBtn.dataset.pjTip); document.getElementById("view-playbook").scrollTop = 0; return; }
  if (e.target.closest("[data-pj-back]")) { switchPlaybookSubView("clawd"); return; }

  const openFullBtn = e.target.closest("[data-clawd-open-full]");
  if (openFullBtn) { openClawdSubdomainWebview(openFullBtn.dataset.clawdOpenFull); return; }
  const shareBtn = e.target.closest("[data-clawd-share-app]");
  if (shareBtn) { openClawdWechatShareSheet(shareBtn.dataset.clawdShareApp); return; }
  const exportBtn = e.target.closest("[data-clawd-export-app]");
  if (exportBtn) {
    const targetP = state.projects.find(x => x.projectId === exportBtn.dataset.clawdExportApp) || getActiveProject();
    if (targetP) copyTextWithToast(buildProjectExportText(targetP), "已复制整理好的纯文本内容");
    return;
  }
  if (e.target.id === "copyClawdShareCardBtn") {
    const url = e.target.getAttribute("data-share-url") || "";
    const name = e.target.getAttribute("data-share-name") || "";
    copyTextWithToast(`我用小方格 AI 做了个「${name}」，点开就能用：${url}`, "已复制，去微信粘贴发送");
    closeSheet();
    return;
  }

  // ================= 预览应用内部点按交互 =================
  const p = state.clawdSession || getActiveProject();
  if (!p || !p.runtime) return;

  // 1. 评语生成器
  const cmTag = e.target.closest("[data-cm-toggle-tag]");
  if (cmTag) {
    const tag = cmTag.dataset.cmToggleTag;
    const arr = p.runtime.commentDraft.strengths;
    const idx = arr.indexOf(tag);
    if (idx >= 0) arr.splice(idx, 1);
    else if (arr.length < 4) arr.push(tag);
    rerenderActivePreview();
    return;
  }
  if (e.target.closest("[data-cm-gen]")) {
    const text = generateCommentSentence(p.runtime.commentDraft);
    p.runtime.commentRecords.unshift({
      name: (p.runtime.commentDraft.studentName || "同学").trim(),
      tone: p.runtime.commentDraft.tone || "温暖鼓励",
      text
    });
    rerenderActivePreview();
    showToast("已生成专属评语并存入列表");
    return;
  }
  const cmCopy = e.target.closest("[data-cm-copy]");
  if (cmCopy) {
    const r = p.runtime.commentRecords[Number(cmCopy.dataset.cmCopy)];
    if (r) copyTextWithToast(r.text, `已复制 ${r.name} 的评语`);
    return;
  }

  // 2. 错题练习卡
  const wbSub = e.target.closest("[data-wb-sub]");
  if (wbSub) { p.runtime.wrongSubject = wbSub.dataset.wbSub; rerenderActivePreview(); return; }
  const wbFlip = e.target.closest("[data-wb-flip]");
  if (wbFlip) {
    const c = p.runtime.wrongCards.find(x => x.id === wbFlip.dataset.wbFlip);
    if (c) { c.flipped = !c.flipped; rerenderActivePreview(); }
    return;
  }
  const wbMaster = e.target.closest("[data-wb-master]");
  if (wbMaster) {
    const c = p.runtime.wrongCards.find(x => x.id === wbMaster.dataset.wbMaster);
    if (c) { c.mastered = !c.mastered; rerenderActivePreview(); }
    return;
  }
  if (e.target.closest("[data-wb-add]")) {
    const container = e.target.closest(".pj-app-inline-add");
    const inp = container ? container.querySelector("[data-wb-new-inp]") : null;
    const q = inp ? inp.value.trim() : "";
    p.runtime.wrongCards.unshift({
      id: "wb_" + Date.now(),
      subject: p.runtime.wrongSubject === "全部" ? "数学" : p.runtime.wrongSubject,
      question: q || "新录入错题：已知函数 f(x)=x²-2x+3，求在区间 [0,3] 上的最小值。",
      reason: "建议先画对称轴 x=1 再比较端点值，避免直接代端点。",
      similar: "变式练习：求 g(x)=x²-4x+5 在 [0,3] 上的最大值与最小值。",
      flipped: true,
      mastered: false
    });
    rerenderActivePreview();
    showToast("已录入错题并生成举一反三变式");
    return;
  }

  // 3. 周报整理器
  const wkStyle = e.target.closest("[data-wk-style]");
  if (wkStyle) {
    p.runtime.weeklyStyle = wkStyle.dataset.wkStyle;
    p.runtime.weeklyOutput = generateWeeklyText(p.runtime);
    rerenderActivePreview();
    return;
  }
  if (e.target.closest("[data-wk-gen]")) {
    p.runtime.weeklyOutput = generateWeeklyText(p.runtime);
    rerenderActivePreview();
    copyTextWithToast(p.runtime.weeklyOutput, "周报已排版并复制到剪贴板");
    return;
  }

  // 4. 客户预约订单
  const cyc = e.target.closest("[data-clawd-cycle-order]");
  if (cyc) {
    const o = p.runtime.orders[Number(cyc.dataset.clawdCycleOrder)];
    if (o) { o.status = { "待确认": "进行中", "进行中": "已交付", "已交付": "待确认" }[o.status] || "待确认"; rerenderActivePreview(); }
    return;
  }
  if (e.target.closest("[data-clawd-add-order]")) {
    const container = e.target.closest(".pj-app-inline-add");
    const inp = container ? container.querySelector("[data-order-new-inp]") : null;
    const name = inp ? inp.value.trim() : "";
    p.runtime.orders.unshift({ id: "ORD-" + (108 + p.runtime.orders.length), name: name || ("新预约客户 #" + (p.runtime.orders.length + 1)), status: "待确认" });
    rerenderActivePreview();
    return;
  }

  // 5. 2048
  const dir2048 = e.target.closest("[data-clawd-dir-2048]");
  if (dir2048) {
    move2048(p.runtime, dir2048.dataset.clawdDir2048);
    rerenderActivePreview();
    return;
  }
  const st = e.target.closest("[data-clawd-step-2048]");
  if (st && st.dataset.clawdStep2048 === "reset") {
    p.runtime.grid2048 = [2, 0, 2, 4, 0, 4, 0, 0, 2, 0, 0, 0, 0, 2, 0, 4];
    p.runtime.score2048 = 0;
    rerenderActivePreview();
    return;
  }

  // 6. 露营清单
  const gear = e.target.closest("[data-clawd-toggle-gear]");
  if (gear) { const g = p.runtime.gears[Number(gear.dataset.clawdToggleGear)]; if (g) { g.done = !g.done; rerenderActivePreview(); } return; }
  if (e.target.closest("[data-gear-add]")) {
    const container = e.target.closest(".pj-app-inline-add");
    const inp = container ? container.querySelector("[data-gear-new-inp]") : null;
    const txt = inp ? inp.value.trim() : "";
    p.runtime.gears.unshift({ text: txt || ("补充装备 #" + (p.runtime.gears.length + 1)), done: false });
    rerenderActivePreview();
    return;
  }

  // 7. 下午茶点单
  const madd = e.target.closest("[data-clawd-menu-add]");
  if (madd && p.runtime.menu) { const m = p.runtime.menu[Number(madd.dataset.clawdMenuAdd)]; if (m) { m.count += 1; rerenderActivePreview(); } return; }
  const msub = e.target.closest("[data-clawd-menu-sub]");
  if (msub && p.runtime.menu) { const m = p.runtime.menu[Number(msub.dataset.clawdMenuSub)]; if (m && m.count > 0) { m.count -= 1; rerenderActivePreview(); } return; }

  // 8. 报价计算器
  const q = e.target.closest("[data-clawd-toggle-quote]");
  if (q) { const m = p.runtime.quoteModules[Number(q.dataset.clawdToggleQuote)]; if (m) { m.picked = !m.picked; rerenderActivePreview(); } return; }

  // 9. 通用列表
  const c = e.target.closest("[data-clawd-toggle-custom]");
  if (c) { const r = p.runtime.customRecords[Number(c.dataset.clawdToggleCustom)]; if (r) { r.done = !r.done; r.tag = r.done ? "已完成" : "进行中"; rerenderActivePreview(); } return; }
  if (e.target.closest("[data-clawd-add-custom]")) {
    const container = e.target.closest(".pj-app-inline-add");
    const inp = container ? container.querySelector("[data-custom-new-inp]") : null;
    const lbl = inp ? inp.value.trim() : "";
    p.runtime.customRecords.unshift({ label: lbl || ("新条目 #" + (p.runtime.customRecords.length + 1)), tag: "进行中", done: false });
    rerenderActivePreview();
    return;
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

document.addEventListener("change", e => {
  const p = state.clawdSession || getActiveProject();
  if (!p || !p.runtime) return;
  if (e.target.matches("[data-cm-tone-sel]")) {
    p.runtime.commentDraft.tone = e.target.value;
    rerenderActivePreview();
  }
});

document.addEventListener("input", e => {
  if (e.target.id === "pjListSearch") {
    state.pjListKeyword = e.target.value;
    renderProjectList();
    return;
  }
  const p = state.clawdSession || getActiveProject();
  if (!p || !p.runtime) return;

  if (e.target.matches("[data-cm-name-inp]")) {
    p.runtime.commentDraft.studentName = e.target.value;
    saveProjects();
    return;
  }
  if (e.target.matches("[data-cm-improve-inp]")) {
    p.runtime.commentDraft.improve = e.target.value;
    saveProjects();
    return;
  }
  if (e.target.matches("[data-wk-field]")) {
    p.runtime[e.target.dataset.wkField] = e.target.value;
    p.runtime.weeklyOutput = generateWeeklyText(p.runtime);
    const pre = e.target.closest(".pj-wb-preview-card, .pj-preview-body, .card")?.querySelector(".pj-wk-preview");
    if (pre) pre.textContent = p.runtime.weeklyOutput;
    saveProjects();
    return;
  }

  if (e.target.id !== "clawdMiniSearchInp" && e.target.id !== "clawdFullSearchInp") return;
  p.runtime.searchKeyword = e.target.value;
  const id = e.target.id;
  const pos = e.target.selectionStart;
  rerenderActivePreview();
  const next = document.getElementById(id);
  if (next) { next.focus(); next.setSelectionRange(pos, pos); }
});

/* 离开「造项目」时收起工作台 */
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
