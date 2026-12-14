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
        toolIdea: "随堂分层出题助手",
        recommend: "DeepSeek"
      },
      {
        short: "课文故事",
        saved: "省 30 分钟",
        prompt: "明天给四年级讲《草船借箭》，帮我设计一个 2 分钟课堂开场：用现代孩子听得懂的比喻，提 2 个趣味讨论题。",
        output: "开场比喻：「如果老板让你 3 天造 10 万支箭，完不成扣光零花钱，你是连夜加班，还是想办法找对手借？」\n讨论 1：诸葛亮为什么非挑大雾天，还故意敲鼓呐喊？\n讨论 2：如果你是曹操，听见鼓声不敢出兵，在怕什么？",
        toolIdea: "语文备课互动脚本工具",
        recommend: "Kimi / 豆包"
      }
    ]
  },
  {
    id: "civil",
    name: "公务员",
    cases: [
      {
        short: "会议纪要",
        saved: "省 1 小时",
        prompt: "把下面口语记录整理成正式会议纪要，按「议定事项」「责任科室与时限」输出，简洁平实：老王说电梯审批慢，规划科下周三出简化流程图；小李提物业费欠缴，街道办周五前拉社区协调...",
        output: "一、议定事项与分工\n1. 简化加装电梯流程：规划科牵头，下周三前提交精简版办事流程图。\n2. 协调小区保洁经费：街道办牵头，本周五前召集社区及物业召开协调会。\n二、会前准备\n社区提前摸排汇总物业费历史欠缴台账。",
        toolIdea: "会议纪要与督办台账助手",
        recommend: "腾讯元宝 / WPS AI（注意脱敏）"
      },
      {
        short: "表格公式",
        saved: "省 30 分钟",
        prompt: "Excel 里 A 列姓名、B 列乡镇、C 列补贴金额。帮我写条公式：统计「青山镇」且补贴大于 500 元的总人数，告诉我怎么粘。",
        output: "复制到空白格回车即可：\n=COUNTIFS(B:B, \"青山镇\", C:C, \">500\")\n\n小贴士：若表里写的是「青山镇人民政府」，改成 \"*青山镇*\" 就能模糊匹配。",
        toolIdea: "办公表格公式生成器",
        recommend: "DeepSeek / 豆包"
      },
      {
        short: "通知润色",
        saved: "省 25 分钟",
        prompt: "把停水通知改得更清楚友好，标出时间、楼栋和储水提醒，100 字内：兹定于周四九时至十七时对阳光花园一期实施计划性停水...",
        output: "【停水提醒｜请提前储水】\n阳光花园一期居民：因市政水管检修，明天（周四）09:00 至 17:00 暂停供水，覆盖一期全部楼栋。请今晚提前备水，出门前关紧水龙头，提前恢复将第一时间群内通知。",
        toolIdea: "社区便民通知生成器",
        recommend: "豆包 / 腾讯元宝"
      }
    ]
  },
  {
    id: "family",
    name: "家长",
    cases: [
      {
        short: "体检解读",
        saved: "少焦虑半天",
        prompt: "爸爸 58 岁体检单写：总胆固醇 5.85（上限 5.2）、轻度脂肪肝。大白话解释严不严重？平时做饭怎么调？需要马上吃药吗？",
        output: "1. 通俗说：属于轻度血脂偏高+轻度脂肪肝，中年人很常见，是提醒血管开始有点“油腻”了。\n2. 餐桌调整：少吃内脏、肥肉、油炸和酥皮点心；主食加三分之一燕麦玉米；每天快走 30 分钟。\n3. 就医建议：是否吃药要结合血压血糖，带完整报告挂一次全科或心内科请医生定夺。",
        toolIdea: "家庭体检通俗解读助手",
        recommend: "腾讯元宝 / 豆包（支持拍照）"
      },
      {
        short: "辅导作业",
        saved: "少吼娃一次",
        prompt: "三年级鸡兔同笼：10 个头、28 条腿，几只鸡几只兔？不用方程，教我怎么用讲故事的方法引导娃自己想出来。",
        output: "第一步：让娃当队长吹口哨，喊「全体抬起 2 条腿！」\n第二步：10 只动物一共抬起 20 条腿，地上还剩 28 - 20 = 8 条腿。\n第三步：鸡已经没腿落地了，剩下的 8 条腿全是兔子的！每只兔踩着 2 条腿，所以兔子 8 ÷ 2 = 4 只，鸡 6 只。",
        toolIdea: "家长辅导作业启发助手",
        recommend: "豆包 / DeepSeek"
      },
      {
        short: "带娃出游",
        saved: "省 3 小时",
        prompt: "周末带 65 岁父母和 6 岁娃去苏州玩 2 天，不想赶路，每天最多 2 个轻松景点，中午方便午休，排份不累的行程。",
        output: "Day 1：上午耦园（人少清静、坐摇橹船不费腿）→ 中午平江路吃苏帮菜回酒店午休 → 傍晚金鸡湖散步吹风。\nDay 2：上午苏州博物馆西馆（室内空调+儿童探索馆）→ 下午山塘街喝茶听评弹返程。",
        toolIdea: "家庭慢节奏行程规划器",
        recommend: "Kimi / 豆包"
      }
    ]
  },
  {
    id: "shop",
    name: "开店",
    cases: [
      {
        short: "清仓文案",
        saved: "省 20 分钟",
        prompt: "小区门口水果店，今天下雨客人少，还剩 30 盒刚到的丹东草莓怕放坏。写条发业主群的真实文案，像邻居聊天别像广告。",
        output: "雨天不想出门的邻居看过来！今早刚到的丹东红颜草莓，雨太大店里还剩 20 多盒，留到明天就不脆甜了。今晚原价 38 直接 26 一盒亏本清，顺路下楼拿或私信我，两盒以上我打伞送到单元楼下！",
        toolIdea: "小店朋友圈文案生成器",
        recommend: "豆包 / 腾讯元宝"
      },
      {
        short: "活动算账",
        saved: "避免亏本",
        prompt: "社区奶茶店，鲜奶茶成本 5.2 元卖 14 元。想搞「第二杯半价」，算算两杯毛利率剩多少？有更划算的组合吗？",
        output: "账本核算：两杯实收 21 元、成本 10.4 元，毛利 10.6 元，毛利率降到 50.5%（原单杯 62.8%）。\n更稳玩法：改成「招牌奶茶 + 成本 2.5 元的柠檬水/小食 = 18.8 元套餐」，客单价更高，毛利率守在 59% 以上。",
        toolIdea: "小店促销毛利试算器",
        recommend: "DeepSeek"
      },
      {
        short: "回复差评",
        saved: "稳住客源",
        prompt: "高峰期骑手爆单，顾客一星差评说「面坨了太慢了」。帮我写段体面回复，既诚恳又能让后面点单的人觉得我们靠谱。",
        output: "非常抱歉让您久等了，面条坨了确实影响口感，是我们没协调好高峰出餐和配送节奏。已在后台给您补发无门槛立减券，下次下单备注「汤面分装」，免费为您分开打包保证筋道，感谢监督！",
        toolIdea: "外卖差评高情商回复助手",
        recommend: "豆包 / Kimi"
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
        short: "礼貌催进度",
        saved: "少尴尬内耗",
        prompt: "合作方拖了 2 周还没确认设计稿，再拖就要延期。帮我写段微信消息，礼貌客气但明确明天中午前必须确认。",
        output: "王总您好，打扰啦！咱们上线排期比较紧，为不耽误原定推广节点，设计稿需要在明天（周三）中午 12 点前定稿制作。目前版本有需要微调的地方吗？没问题回个「确认」我就直接往下推进啦，辛苦您！",
        toolIdea: "职场高情商沟通话术库",
        recommend: "豆包 / 腾讯元宝"
      },
      {
        short: "合同查坑",
        saved: "省 1 小时",
        prompt: "（拖入租房/合作合同后发这句）用普通人听得懂的话，帮我划出合同里对我最不利的 3 条：重点看违约金、押金退还和维修责任。",
        output: "已标出 3 处需协商条款：\n1. 提前退租扣 2 个月押金且不退余款，建议改为提前 30 天通知减免违约金。\n2. 家电自然老化维修写成了租客承担，应明确非人为损坏归房东。\n3. 未写押金退还时限，建议补充「退房后 3 个工作日内原路退还」。",
        toolIdea: "合同避坑自查清单工具",
        recommend: "Kimi（擅长读长 PDF）"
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
    oldDesc: "法律条文具体编号、医疗确诊与用药剂量、财务盖章数字——AI 遇到盲区偶尔会顺口编造。",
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
let introRoleId = "teacher";
let introCaseIdx = 0;
let basicsCompareIdx = 0;
let basicsCompareMode = "good";
let basicsStepIdx = 0;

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
        <span class="in-eyebrow">全民 AI 指南</span>
        <button type="button" class="in-text-link" data-jump-feed-sub="news">看前沿情报 ›</button>
      </div>
      <h2 class="in-headline">3 分钟，看懂 AI 能为你做什么</h2>
      <p class="in-lead">选一个日常身份，看一句大白话怎么让 AI 10 秒交作业</p>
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
        </div>
      </div>

      <div class="in-card-footer">
        <button type="button" class="in-btn-primary" id="introCopyPromptBtn">复制这句去问 AI</button>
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

    <!-- 底部极简进阶引导行 -->
    <div class="in-next-row">
      <button type="button" class="in-next-btn" data-jump-basics-lab="1">学怎么提问更好用 ›</button>
      <button type="button" class="in-next-btn" data-jump-feed-sub="models">浏览 468 款模型库 ›</button>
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
    const scroller = document.getElementById("phoneScroll");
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
