"use strict";
/* 模块 14：全民认识 AI（极简编辑风零套娃排版 + 全职业真实演示 + 小白提问互动）
 * 设计原则：纯白单层卡片 + 发丝分隔线 + 严控字数密度 + 森林墨绿单主色，与原有 5-Tab 体系无缝统一。
 */

const INTRO_ROLES = [
  {
    id: "teacher",
    name: "老师",
    cases: [
      {
        short: "期末评语",
        saved: "省 2 小时",
        prompt: "我是小学五年级班主任，帮我给陈宇航写 85 字期末评语：性格内向、计算常粗心，但劳动积极、画画很好。语气温暖具体，不要官话。",
        output: "宇航是个安静又踏实的孩子，每次大扫除总能看到你默默擦净黑板的身影，画笔下的色彩也总让老师惊喜。这学期如果在计算后多留两分钟回头检查，粗心的小毛病一定会被你拿下。新学期愿你更勇敢地举起手，让更多人听见你的好想法！",
        toolIdea: "班级期末评语批量生成器",
        recommend: "豆包 / Kimi"
      },
      {
        short: "分层出题",
        saved: "省 40 分钟",
        prompt: "围绕初二物理「浮力」，出 3 道随堂小测：1 道生活基础题、1 道易错辨析、1 道潜艇拔高题，并给简明讲评要点。",
        output: "1. 基础：鸡蛋在清水中下沉，加盐搅拌后上浮，浮力变大还是变小？\n2. 辨析：物体浸入水中越深，浮力越大，对吗？（易错点：只看排开液体体积）\n3. 拔高：潜艇靠改变自身重力还是浮力实现下潜？用 2 句话说明。",
        toolIdea: "随堂分层出题小工具",
        recommend: "DeepSeek"
      },
      {
        short: "课堂导入",
        saved: "省 30 分钟",
        prompt: "明天给四年级讲《草船借箭》，帮我设计一个 2 分钟课堂开场：用现代孩子听得懂的比喻，提 2 个趣味讨论题。",
        output: "开场比喻：「如果班长让你 3 天凑齐 10 万支铅笔，凑不齐扣光小红花，你是连夜削铅笔，还是想办法找隔壁班借？」\n讨论 1：诸葛亮为什么非挑大雾天，还故意敲鼓呐喊？\n讨论 2：如果你是曹操，听见鼓声不敢出兵，在怕什么？",
        toolIdea: "语文备课互动脚本工具",
        recommend: "Kimi / 豆包"
      }
    ]
  },
  {
    id: "family",
    name: "家长",
    cases: [
      {
        short: "辅导作业",
        saved: "少吼娃一次",
        prompt: "三年级鸡兔同笼：10 个头、28 条腿，几只鸡几只兔？不用方程，教我怎么用讲故事的方法引导娃自己想出来。",
        output: "第一步：让娃当队长吹口哨，喊「全体抬起 2 条腿！」\n第二步：10 只动物一共抬起 20 条腿，地上还剩 28 - 20 = 8 条腿。\n第三步：鸡已经没腿落地了，剩下的 8 条腿全是兔子的！每只兔踩着 2 条腿，所以兔子 8 ÷ 2 = 4 只，鸡 6 只。",
        toolIdea: "家长辅导作业启发卡",
        recommend: "豆包 / DeepSeek"
      },
      {
        short: "体检解读",
        saved: "少焦虑半天",
        prompt: "爸爸 58 岁体检单写：总胆固醇 5.85（上限 5.2）、轻度脂肪肝。大白话解释严不严重？平时做饭怎么调？需要马上吃药吗？",
        output: "1. 通俗说：属于轻度血脂偏高加轻度脂肪肝，中年人很常见，是提醒血管开始有点油腻了。\n2. 餐桌调整：少吃内脏、肥肉、油炸和酥皮点心；主食加三分之一燕麦玉米；每天快走 30 分钟。\n3. 就医建议：是否吃药要结合血压血糖，带完整报告挂一次全科或心内科请医生定夺。",
        toolIdea: "家庭体检单通俗解读器",
        recommend: "腾讯元宝 / 豆包"
      },
      {
        short: "带娃出游",
        saved: "省 3 小时",
        prompt: "周末带 65 岁父母和 6 岁娃去苏州玩 2 天，不想赶路，每天最多 2 个轻松景点，中午方便午休，排份不累的行程。",
        output: "Day 1：上午耦园（人少清静、坐摇橹船不费腿）→ 中午平江路吃苏帮菜回酒店午休 → 傍晚金鸡湖散步吹风。\nDay 2：上午苏州博物馆西馆（室内空调加儿童探索馆）→ 下午山塘街喝茶听评弹返程。",
        toolIdea: "家庭慢节奏出游规划表",
        recommend: "Kimi / 豆包"
      }
    ]
  },
  {
    id: "office",
    name: "上班族",
    cases: [
      {
        short: "流水改周报",
        saved: "省 30 分钟",
        prompt: "把这几句整理成给领导看的周报，分「本周进展」「下周计划」，干练不浮夸：打了30多个电话约到4个演示；整理了售后常见问题发群里；下周跟进这4家并改报价表。",
        output: "【本周进展】\n1. 客户拓新：回访 30+ 意向客户，锁定 4 家重点客户上门演示档期。\n2. 团队沉淀：梳理《售后高频问题应答清单》并同步全员，减少重复沟通。\n【下周计划】\n推进 4 家演示客户报价磋商，并完成新版阶梯报价表修订。",
        toolIdea: "打工人周报一键整理器",
        recommend: "豆包 / WPS AI"
      },
      {
        short: "表格公式",
        saved: "省 25 分钟",
        prompt: "Excel 里 A 列姓名、B 列部门、C 列报销金额。帮我写条公式：统计「市场部」且报销大于 500 元的总笔数，告诉我怎么粘。",
        output: "复制到空白格回车即可：\n=COUNTIFS(B:B, \"市场部\", C:C, \">500\")\n\n小贴士：若表里写的是「华东市场部」，改成 \"*市场部*\" 就能自动包含匹配。",
        toolIdea: "办公表格公式速查器",
        recommend: "DeepSeek / 豆包"
      },
      {
        short: "礼貌催进度",
        saved: "少尴尬内耗",
        prompt: "合作方拖了 2 周还没确认设计稿，再拖就要延期。帮我写段微信消息，礼貌客气但明确明天中午前必须确认。",
        output: "王总您好，打扰啦！咱们上线排期比较紧，为不耽误原定推广节点，设计稿需要在明天（周三）中午 12 点前定稿制作。目前版本有需要微调的地方吗？没问题回个「确认」我就直接往下推进啦，辛苦您！",
        toolIdea: "职场高情商沟通话术卡",
        recommend: "豆包 / 腾讯元宝"
      }
    ]
  },
  {
    id: "student",
    name: "学生",
    cases: [
      {
        short: "错题讲透",
        saved: "省 40 分钟",
        prompt: "我是高一学生，二次函数在闭区间上的含参最值题总分不清对称轴讨论。别直接给答案，分 3 步教我怎么画草图判断，再出 1 道同类型小测题。",
        output: "1. 先钉死区间：在纸上画出 x∈[1, 3] 两根竖线。\n2. 移动对称轴 x=a：只需看它在区间左边（a<1）、中间（1≤a≤3）、右边（a>3）三种位置，开口向上时离轴越远值越大。\n3. 同类小测：求 f(x)=x²-2ax+1 在 [0, 2] 上的最小值，试试看先分哪三段？",
        toolIdea: "错题举一反三练习卡",
        recommend: "DeepSeek / 豆包"
      },
      {
        short: "报告提纲",
        saved: "省 2 小时",
        prompt: "下周交《乡土中国》1500 字读书报告，我读完了前四章但不知怎么下笔。帮我列一份有具体论点、能结合大学宿舍生活举例的 3 段式提纲，不要套话。",
        output: "一、核心切入：用「差序格局」看现代大学生的社交圈层（300字）\n二、身边案例：对比同乡会互助与宿舍公用卫生排班，拆解熟人伦理与团体契约的碰撞（800字）\n三、个人思考：为什么回老家过年和在校园社团像两套相处规则（400字）",
        toolIdea: "读书报告与论文提纲助手",
        recommend: "Kimi / DeepSeek"
      },
      {
        short: "口语陪练",
        saved: "省报班费",
        prompt: "明天英语四级口语考试，话题是「校园外卖利弊」。用自然好记的句子帮我写一段 40 秒发言，标出 3 个加分短语，再模拟考官追问我 1 句。",
        output: "发言要点：Campus delivery saves precious time between classes (亮点1: tight schedule), though plastic waste remains an issue (亮点2: eco-friendly alternatives). Overall, setting pickup lockers balances convenience and campus safety (亮点3: strike a balance).\n考官追问：How often do you order takeout at school, and why?",
        toolIdea: "英语口语随身模拟考官",
        recommend: "豆包（支持实时语音对练）"
      }
    ]
  }
];

const INTRO_MYTHS = [
  {
    id: "search_vs_ai",
    tab: "vs 搜索引擎",
    oldTitle: "百度 / 微信搜一搜",
    oldDesc: "搜「剩西红柿和米饭做什么」→ 给你 20 条带广告的网页链接，自己挨个翻、自己算份量。",
    newTitle: "现在的 AI 助手",
    newDesc: "直接说「15 分钟给娃做顿少油番茄烩饭」→ 当场生成精确步骤，还能追问「孩子不吃葱怎么改」。",
    takeaway: "搜索是帮你找资料链接，AI 是听懂条件后直接替你把活干完。"
  },
  {
    id: "old_vs_new",
    tab: "vs 刷脸算法",
    oldTitle: "上一代专用 AI（藏在后台）",
    oldDesc: "刷脸门禁、抖音推荐、反腐数据预警都像「专职安检员」：按固定规则干一件事，没法陪你聊天写材料。",
    newTitle: "新一代大模型 AI（人人可用）",
    newDesc: "像读过海量书的「通才实习生」：听得懂大白话，写公文、看体检单、算账、辅导作业都能上手。",
    takeaway: "以前 AI 藏在专业系统后台，现在变成了手机里人人随时能指挥的助手。"
  },
  {
    id: "trust_boundary",
    tab: "靠谱吗",
    oldTitle: "这些事务必自己核对",
    oldDesc: "法律条文具体编号、医疗确诊与用药剂量、财务盖章数字：AI 遇到知识盲区偶尔会顺口编造。",
    newTitle: "这些事放心交给它提速",
    newDesc: "写初稿、整理会议纪要、改语气、出练习题、长文档划重点、翻译大白话，省下 80% 苦力。",
    takeaway: "把它当成极快的草稿助手，省下重复劳动，最终把关拍板永远归你。"
  }
];

const FREE_TOOL_GUIDE = [
  {
    need: "聊天问事 · 写文案 · 拍照问图",
    tools: "豆包 / 腾讯元宝",
    tip: "完全免费，微信搜小程序或手机 App 直接语音提问"
  },
  {
    need: "读长 PDF 合同 · 深度查资料",
    tools: "Kimi / DeepSeek",
    tip: "把几十页文件直接扔进去，10 秒帮你划重点"
  },
  {
    need: "表格公式 · 会议纪要 · PPT",
    tools: "WPS AI / 飞书妙记",
    tip: "长在常用办公软件里，不用来回复制粘贴"
  }
];

const BASICS_PROMPT_COMPARE = [
  {
    id: "leave",
    label: "写请假条",
    badPrompt: "帮我写个请假条",
    badReply: "尊敬的领导：因个人原因需请假一天，望批准。此致敬礼。（生硬且缺时间与交接，领导还得反问）",
    goodPrompt: "给部门主管发微信请半天假：明早周四下午复查牙齿，手头报表今晚发完，急事微信随时联系。语气自然，80 字内。",
    goodReply: "张哥，跟您请半天假：明天下午预约了医院复查牙齿。手头月度报表今晚会核对发您，明午手机保持畅通，有急事随时微信找我。麻烦您审批一下，谢谢张哥！"
  },
  {
    id: "summary",
    label: "总结政策",
    badPrompt: "总结一下这篇文章",
    badReply: "本文围绕医保政策改革展开，介绍了门诊共济保障机制的背景、意义与展望……（像目录，看完仍不懂跟我有啥关系）",
    goodPrompt: "我 35 岁在职交医保，把这篇医保新规总结成 3 条大白话：卡里钱变多变少？平时看门诊怎么报？要办啥手续？",
    goodReply: "1. 个人账户划入略少，但门诊报销额度明显提高了；\n2. 感冒拿药优先去签约社区医院，报销比例最高 75%；\n3. 不用跑线下，在「国家医保服务平台」小程序绑家庭共济即可。"
  },
  {
    id: "explain",
    label: "讲懂概念",
    badPrompt: "什么是通货膨胀",
    badReply: "通货膨胀是指在货币流通条件下，因货币实际需求小于货币供给，导致货币贬值、物价持续普遍上涨的现象。",
    goodPrompt: "用买包子举例，2 句话给初中生讲懂什么是通货膨胀，顺便说一句为什么钱光存活期会变少。",
    goodReply: "去年 10 块钱能买 5 个肉包子，今年 10 块钱只能买 4 个了，这就是通货膨胀：钱数字没变，能换到的东西变少了。光存几乎没利息的活期，几年后实际购买力就会悄悄缩水。"
  }
];

const BASICS_HOW_STEPS = [
  {
    badge: "01 · 拆解隐含条件",
    title: "先听懂你没明说的限制",
    desc: "发一句「明天杭州下雨，带 6 岁娃去哪玩」，AI 会先拆出 4 个条件：",
    chips: ["明天", "杭州", "下雨 → 必须室内", "6 岁娃 → 有趣不累"]
  },
  {
    badge: "02 · 按常识排坑",
    title: "自动划掉不合适的选项",
    desc: "不像搜索只认字面，AI 会像熟人一样先帮你避坑：",
    chips: ["✗ 西湖划船（淋雨）", "✗ 爬灵隐山（路滑）", "✓ 浙江自然博物院", "✓ 杭州低碳科技馆"]
  },
  {
    badge: "03 · 顺手排成方案",
    title: "按时间顺序组织成直接能用的答复",
    desc: "最后把筛选出的室内去处串成半天/一天安排发给你：",
    chips: ["上午：自然博物院看恐龙", "中午：武林广场室内吃饭", "提醒：馆内空调足带薄外套"]
  }
];

let introMythIdx = 0;
let introRoleId = (function () {
  try { return localStorage.getItem("fungrid_user_role") || "teacher"; } catch (_) { return "teacher"; }
})();
let introCaseIdx = 0;
let basicsCompareIdx = 0;
let basicsCompareMode = "good";
let basicsStepIdx = 0;

window.setIntroRole = function (roleId) {
  if (INTRO_ROLES.some(r => r.id === roleId)) {
    introRoleId = roleId;
    introCaseIdx = 0;
    try { localStorage.setItem("fungrid_user_role", roleId); } catch (_) {}
    renderIntroView();
  }
};
window.getIntroRole = function () { return introRoleId; };

function renderIntroView() {
  const mount = document.getElementById("introHubMount");
  if (!mount) return;

  const role = INTRO_ROLES.find(r => r.id === introRoleId) || INTRO_ROLES[0];
  const activeCase = role.cases[introCaseIdx] || role.cases[0];
  const myth = INTRO_MYTHS[introMythIdx] || INTRO_MYTHS[0];

  mount.innerHTML = `
    <!-- 无框极简编辑抬头：直接落在云灰纸面上，把第一屏黄金视野留给真实场景 -->
    <header class="in-masthead">
      <div class="in-masthead-top">
        <span class="in-eyebrow">老师 · 家长 · 上班族 · 学生</span>
        <button type="button" class="in-text-link" data-open-onboard="1">切换身份引导 ›</button>
      </div>
      <h2 class="in-headline">3 分钟，看懂 AI 能帮你省下什么活</h2>
      <p class="in-lead">选日常身份，照着发句大白话，还能一键做成小工具</p>
    </header>

    <!-- 板块 1（首屏主角）：选你的身份，真实对话演示（单层纯白卡片，零套娃） -->
    <section class="card in-card" id="introRolesAnchor" data-hotspot>
      <div class="in-role-strip" id="introRoleTabs">
        ${INTRO_ROLES.map(r => `
          <button type="button" class="in-role-chip ${r.id === role.id ? "active" : ""}" data-intro-role="${esc(r.id)}">${esc(r.name)}</button>
        `).join("")}
      </div>

      <div class="in-case-tabs">
        ${role.cases.map((c, idx) => `
          <button type="button" class="in-case-tab ${idx === introCaseIdx ? "active" : ""}" data-intro-case="${idx}">
            <span>${esc(c.short)}</span>
            <em>${esc(c.saved)}</em>
          </button>
        `).join("")}
      </div>

      <div class="in-dialog">
        <div class="in-dialog-block ask">
          <div class="in-dialog-meta">
            <span>你发一句大白话</span>
          </div>
          <p class="in-dialog-body">${esc(activeCase.prompt)}</p>
        </div>

        <div class="in-dialog-divider"><span>AI 约 8 秒生成</span></div>

        <div class="in-dialog-block ans">
          <div class="in-dialog-meta">
            <span class="brand">AI 交出的成品</span>
            <em class="in-rec-tag">免费可用 · ${esc(activeCase.recommend)}</em>
          </div>
          <p class="in-dialog-body pre">${esc(activeCase.output)}</p>
          <div class="ai-gen-watermark">示例内容由 AI 生成，关键数据与专业决策请自行核对</div>
        </div>
      </div>

      <div class="in-card-footer">
        <button type="button" class="in-btn-primary" id="introCopyPromptBtn">复制这句照着问</button>
        <button type="button" class="in-btn-secondary" id="introBuildToolBtn" data-tool-idea="${esc(activeCase.toolIdea)}">做成小工具 ›</button>
      </div>
    </section>

    <!-- 板块 2：3 个常见误解，单层发丝线极简对比（无多色盒子嵌套） -->
    <div class="section-head">
      <h2>3 个误解，一眼分清 AI 是什么</h2>
      <span class="in-counter">${introMythIdx + 1}/${INTRO_MYTHS.length}</span>
    </div>
    <section class="card in-card" data-hotspot>
      <div class="seg-control in-seg" id="introMythTabs">
        ${INTRO_MYTHS.map((m, idx) => `
          <button type="button" class="seg-btn ${idx === introMythIdx ? "active" : ""}" data-intro-myth="${idx}">${esc(m.tab)}</button>
        `).join("")}
      </div>

      <div class="in-diff-list">
        <div class="in-diff-row">
          <span class="in-diff-dot muted"></span>
          <div>
            <strong>${esc(myth.oldTitle)}</strong>
            <p>${esc(myth.oldDesc)}</p>
          </div>
        </div>
        <div class="in-diff-row">
          <span class="in-diff-dot brand"></span>
          <div>
            <strong>${esc(myth.newTitle)}</strong>
            <p>${esc(myth.newDesc)}</p>
          </div>
        </div>
      </div>

      <div class="in-quote-bar">${esc(myth.takeaway)}</div>
    </section>

    <!-- 板块 3：手机免费就能用的工具（标准微信设置列表式发丝分隔，零嵌套卡片） -->
    <div class="section-head">
      <h2>手机上免费就能试</h2>
      <span style="font-size:11px;color:var(--ink-3);">国内直连</span>
    </div>
    <section class="card in-list-card" data-hotspot>
      ${FREE_TOOL_GUIDE.map(item => `
        <div class="in-list-row">
          <div class="in-list-main">
            <strong>${esc(item.need)}</strong>
            <span>${esc(item.tip)}</span>
          </div>
          <em class="in-list-val">${esc(item.tools)}</em>
        </div>
      `).join("")}
    </section>

    <!-- 底部主线闭环引导 + 进阶折叠轻入口 -->
    <div class="in-next-row">
      <button type="button" class="in-next-btn" data-jump-basics-lab="1">第 2 步：学怎么提问 ›</button>
      <button type="button" class="in-next-btn primary-soft" data-jump-clawd-lab="1">第 3 步：做个小工具 ›</button>
    </div>
    <div class="in-adv-foot">
      <span>进阶探索：</span>
      <button type="button" data-jump-feed-sub="news">今日 AI 看点</button>
      <i>·</i>
      <button type="button" data-jump-feed-sub="models">大模型选型库</button>
    </div>
  `;
}

function renderLabBasicsWidgets() {
  const cmpMount = document.getElementById("basicsCompareMount");
  if (cmpMount) {
    const item = BASICS_PROMPT_COMPARE[basicsCompareIdx] || BASICS_PROMPT_COMPARE[0];
    const isGood = basicsCompareMode === "good";
    cmpMount.innerHTML = `
      <div class="in-role-strip" style="margin-bottom:10px;">
        ${BASICS_PROMPT_COMPARE.map((c, idx) => `
          <button type="button" class="in-role-chip ${idx === basicsCompareIdx ? "active" : ""}" data-basics-cmp="${idx}">${esc(c.label)}</button>
        `).join("")}
      </div>
      <div class="seg-control" style="margin-bottom:12px;">
        <button type="button" class="seg-btn ${!isGood ? "active" : ""}" data-basics-mode="bad">随口问一句</button>
        <button type="button" class="seg-btn ${isGood ? "active" : ""}" data-basics-mode="good">多说两句背景</button>
      </div>
      <div class="in-dialog-block ${isGood ? "ans" : "bad"}" style="margin-bottom:10px;">
        <div class="in-dialog-meta">
          <span class="${isGood ? "brand" : "bad"}">${isGood ? "聪明问法" : "随口问法"}</span>
        </div>
        <p class="in-dialog-body">“${esc(isGood ? item.goodPrompt : item.badPrompt)}”</p>
      </div>
      <div class="in-basics-reply">
        <span class="in-basics-reply-lbl">AI 回答效果</span>
        <p>${esc(isGood ? item.goodReply : item.badReply)}</p>
      </div>
      <div class="in-quote-bar" style="margin-top:10px;">万能好问法：说清你是谁 + 给谁看 + 字数或格式要求</div>
    `;
  }

  const howMount = document.getElementById("basicsHowMount");
  if (howMount) {
    const step = BASICS_HOW_STEPS[basicsStepIdx] || BASICS_HOW_STEPS[0];
    howMount.innerHTML = `
      <div class="seg-control" style="margin-bottom:12px;">
        ${BASICS_HOW_STEPS.map((s, idx) => `
          <button type="button" class="seg-btn ${idx === basicsStepIdx ? "active" : ""}" data-basics-step="${idx}">
            0${idx + 1} ${idx === 0 ? "抓重点" : idx === 1 ? "排坑" : "写方案"}
          </button>
        `).join("")}
      </div>
      <div class="in-step-body">
        <div class="in-step-kicker">${esc(step.badge)}</div>
        <h4>${esc(step.title)}</h4>
        <p>${esc(step.desc)}</p>
        <div class="basics-chip-wrap">
          ${step.chips.map(ch => {
            const cls = ch.startsWith("✗") ? "no" : ch.startsWith("✓") ? "yes" : "neu";
            return `<span class="basics-chip ${cls}">${esc(ch)}</span>`;
          }).join("")}
        </div>
      </div>
    `;
  }
}

document.addEventListener("click", e => {
  const mythBtn = e.target.closest("[data-intro-myth]");
  if (mythBtn) {
    introMythIdx = Number(mythBtn.dataset.introMyth) || 0;
    renderIntroView();
    return;
  }

  const roleBtn = e.target.closest("[data-intro-role]");
  if (roleBtn) {
    introRoleId = roleBtn.dataset.introRole;
    introCaseIdx = 0;
    renderIntroView();
    return;
  }

  const caseBtn = e.target.closest("[data-intro-case]");
  if (caseBtn) {
    introCaseIdx = Number(caseBtn.dataset.introCase) || 0;
    renderIntroView();
    return;
  }

  const jumpFeedSub = e.target.closest("[data-jump-feed-sub]");
  if (jumpFeedSub) {
    if (state.activeTab !== "feed") switchTab("feed");
    if (typeof switchFeedSubView === "function") switchFeedSubView(jumpFeedSub.dataset.jumpFeedSub);
    return;
  }

  const jumpBasicsLab = e.target.closest("[data-jump-basics-lab]");
  if (jumpBasicsLab) {
    switchTab("lab");
    const filterBtn = document.querySelector('#labTopicFilter [data-lcat="basics"]');
    if (filterBtn) filterBtn.click();
    const scroller = document.getElementById("view-lab");
    if (scroller) scroller.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  if (e.target.closest("#introCopyPromptBtn")) {
    const role = INTRO_ROLES.find(r => r.id === introRoleId) || INTRO_ROLES[0];
    const activeCase = role.cases[introCaseIdx] || role.cases[0];
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(activeCase.prompt).catch(() => {});
    }
    showToast("已复制提问，直接粘贴到豆包 / DeepSeek / 元宝即可试用");
    return;
  }

  const buildBtn = e.target.closest("#introBuildToolBtn");
  if (buildBtn) {
    const idea = buildBtn.dataset.toolIdea || "我的日常 AI 小工具";
    if (typeof jumpToClawdProjectLab === "function") {
      jumpToClawdProjectLab(idea);
      showToast("已进入「造项目」，一句话把场景变成专属小工具");
    }
    return;
  }

  const bCmpBtn = e.target.closest("[data-basics-cmp]");
  if (bCmpBtn) {
    basicsCompareIdx = Number(bCmpBtn.dataset.basicsCmp) || 0;
    renderLabBasicsWidgets();
    return;
  }

  const bModeBtn = e.target.closest("[data-basics-mode]");
  if (bModeBtn) {
    basicsCompareMode = bModeBtn.dataset.basicsMode;
    renderLabBasicsWidgets();
    return;
  }

  const bStepBtn = e.target.closest("[data-basics-step]");
  if (bStepBtn) {
    basicsStepIdx = Number(bStepBtn.dataset.basicsStep) || 0;
    renderLabBasicsWidgets();
    return;
  }
});

(function initAiForEveryone() {
  renderIntroView();
  renderLabBasicsWidgets();
  if (typeof switchFeedSubView === "function") {
    switchFeedSubView("intro");
  }
})();
