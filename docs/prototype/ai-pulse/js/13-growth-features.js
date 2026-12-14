"use strict";
/* 模块 13：竞争力增长套件
 * 1. 社区作品「一键魔改同款 (Remix)」：把他人已上线二级域名应用复制进自己对话沙盒，10 秒改出个人版
 * 2. 开源试跑「30 秒体检评分卡」+「一键托管成我的永久二级域名」：把轻量 GitHub 工具直接变成个人长期网址
 * 3. 「每日 30 秒 AI 盲测挑战」：4 题眼力互动测验 + 微信群战绩挑战卡 (localStorage 持久化)
 */

const QUIZ_STORAGE_KEY = "fungrid_daily_quiz_v1";

/* ================= 1. 社区作品一键魔改同款 (Remix) ================= */
function remixCommunityProject(refId, fallbackTitle, authorName) {
  const source = (state.projects || []).find(p => p.projectId === refId);
  const baseTitle = (source && source.title) || fallbackTitle || "在线应用";
  const fromAuthor = authorName || "林知夏";
  const newProj = createProject(baseTitle + " · 我的魔改版");
  newProj.title = baseTitle.length > 10 ? baseTitle.slice(0, 10) + "(魔改)" : baseTitle + "(魔改)";
  newProj.presetKey = source ? source.presetKey : detectClawdPresetFromText(baseTitle);
  newProj.stage = "built";
  newProj.version = 1;
  newProj.publishedVersion = 0;
  newProj.remixedFrom = fromAuthor;
  newProj.addons = source ? JSON.parse(JSON.stringify(source.addons)) : { statsBar: true, searchFilter: false, shareBtn: true };
  if (source && source.runtime) {
    newProj.runtime = JSON.parse(JSON.stringify(source.runtime));
  }
  newProj.messages = [
    {
      role: "ai",
      text: `已从 @${fromAuthor} 的「${baseTitle}」复刻完整骨架与交互逻辑（独立沙盒 ${newProj.projectId}）。直接说你想改哪里，10 秒就能发布成你自己的二级域名：`,
      kind: "preview",
      ver: 1
    }
  ];

  state.projects.unshift(newProj);
  if (typeof saveProjects === "function") saveProjects();
  if (typeof closeCommunitySubPage === "function") closeCommunitySubPage();
  switchTab("playbook");
  if (typeof switchPlaybookSubView === "function") switchPlaybookSubView("clawd");
  if (typeof renderProjectList === "function") renderProjectList();
  if (typeof openProjectChat === "function") openProjectChat(newProj.projectId);
  showToast(`已复刻 @${fromAuthor} 的同款，直接发一句就能魔改上线`);
}

/* ================= 2. 开源试跑 30 秒体检评分卡 + 一键托管成永久二级域名 ================= */
function evaluateOssHealth(repo) {
  const isHeavy = repo.runnable === "heavy";
  const isConfig = repo.runnable === "config";
  const licenseOk = /MIT|Apache|BSD/i.test(repo.license || "");
  const score = isHeavy ? 62 : isConfig ? 84 : 94;
  const verdict = isHeavy
    ? "显存劝退 · 建议直接用云端 API"
    : isConfig
      ? "推荐折腾 · 配好 API Key 即可跑"
      : "极度推荐 · 零依赖开箱秒跑";
  const items = [
    { label: "商用协议", val: licenseOk ? `${repo.license} 放心商用` : `${repo.license || "需核查"} 注意条款`, tone: licenseOk ? "ok" : "warn" },
    { label: "社区活跃", val: `${Number(repo.stars || 0).toLocaleString()} ★ · ${repo.updatedAt || "活跃"}`, tone: "ok" },
    { label: "装环境难度", val: isHeavy ? "极高 (多卡集群)" : isConfig ? "中等 (需配 Key)" : "极简 (单容器秒启)", tone: isHeavy ? "bad" : isConfig ? "warn" : "ok" },
    { label: "硬件门槛", val: isHeavy ? "需 670GB+ 显存" : isConfig ? "2核4G 可流畅跑" : "普通轻薄本即跑", tone: isHeavy ? "bad" : "ok" }
  ];
  return { score, verdict, items, isHeavy };
}

function buildOssHealthReportHtml(repo) {
  const h = evaluateOssHealth(repo);
  const scoreCls = h.score >= 85 ? "ok" : h.score >= 70 ? "warn" : "bad";
  return `
    <div class="oss-health-card">
      <div class="oss-health-head">
        <div>
          <span class="oss-health-eyebrow">30 秒体检报告</span>
          <strong>${esc(h.verdict)}</strong>
        </div>
        <div class="oss-health-right">
          <span class="oss-health-score ${scoreCls} tabular">${h.score}分</span>
          <button type="button" class="section-link" data-oss-share-health="${esc(repo.fullName)}" style="font-size:11px;">转发体检卡 ›</button>
        </div>
      </div>
      <div class="oss-health-grid">
        ${h.items.map(it => `
          <div class="oss-hg-item">
            <span>${esc(it.label)}</span>
            <b class="${it.tone}">${esc(it.val)}</b>
          </div>
        `).join("")}
      </div>
    </div>`;
}

function openOssHealthShareSheet(fullName) {
  const repo = (state.ossRepos || []).find(r => r.fullName === fullName);
  if (!repo) return;
  const h = evaluateOssHealth(repo);
  const summaryTxt = `【小方格 AI · GitHub 30秒体检】${repo.fullName} (${h.score}分 · ${h.verdict}) | 协议: ${repo.license} | 一句话: ${repo.analysis.oneLiner}`;
  openSheet(`
    <h3 style="font-size:15px;">开源项目 30 秒体检分享卡</h3>
    <div style="background:#EDEDED;border-radius:12px;padding:12px;margin:10px 0;">
      <div class="wx-chat-bubble" style="margin:0 auto;">
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:10px;color:#64748B;margin-bottom:5px;">
          <span>小方格 AI · 开源体检</span>
          <strong style="color:#0F6A4B;">${h.score} 分</strong>
        </div>
        <strong style="font-size:13px;display:block;color:#111822;">${esc(repo.fullName)}</strong>
        <p style="font-size:11.2px;color:#4B5565;line-height:1.45;margin:4px 0 6px;">${esc(h.verdict)}。${esc(repo.analysis.oneLiner)}</p>
        <div style="display:flex;gap:5px;flex-wrap:wrap;font-size:10px;color:#0F6A4B;">
          ${h.items.map(i => `<span style="background:#EDF7F3;padding:1px 6px;border-radius:4px;">${esc(i.label)}: ${esc(i.val)}</span>`).join("")}
        </div>
      </div>
    </div>
    <button class="btn-block" id="copyOssHealthTxtBtn" data-copy-raw="${esc(summaryTxt)}" type="button">复制体检结论发微信群</button>
  `);
}

function deployOssRepoAsPermanentSubdomain(fullName) {
  const repo = (state.ossRepos || []).find(r => r.fullName === fullName);
  if (!repo) return;
  if (repo.runnable === "heavy") {
    showToast("该仓库需重型 GPU 集群，无法托管为轻量二级域名");
    return;
  }
  const existing = (state.projects || []).find(p => p.ossOrigin === repo.fullName);
  if (existing) {
    showToast(`已为你托管过专属域名：${existing.projectId}.code.clawdrouter.com`);
    if (typeof openClawdSubdomainWebview === "function") openClawdSubdomainWebview(existing.projectId);
    return;
  }

  const p = createProject(repo.shortName + " 个人私服");
  p.title = repo.shortName + " · 个人私服";
  p.presetKey = "custom";
  p.stage = "built";
  p.version = 1;
  p.publishedVersion = 1;
  p.ossOrigin = repo.fullName;
  p.remixedFrom = "GitHub 开源托管";
  p.runtime.customRecords = [
    { label: `${repo.fullName} 容器实例运行正常`, tag: "HTTPS 在线", done: true },
    { label: `运行环境：${repo.runtime.slice(0, 22)}`, tag: "已绑定域名", done: true },
    { label: "随时可继续对话增改自定义页面功能", tag: "可二次开发", done: false }
  ];
  p.messages = [
    { role: "user", text: `帮我把 GitHub 开源项目 ${repo.fullName} 托管成我的永久二级域名` },
    { role: "ai", text: "已完成一键构建并绑定独立二级域名，已自动存入「我的 · 在线应用」：", kind: "published", ver: 1 }
  ];

  state.projects.unshift(p);
  if (typeof saveProjects === "function") saveProjects();
  if (typeof renderProjectList === "function") renderProjectList();
  if (typeof renderMeTab === "function") renderMeTab();
  showToast(`已部署专属永久域名：${p.projectId}.code.clawdrouter.com`);
  if (typeof openClawdSubdomainWebview === "function") openClawdSubdomainWebview(p.projectId);
}

/* ================= 3. 每日 30 秒 AI 盲测挑战 (含微信群战绩分享卡) ================= */
const DAILY_QUIZ_BANK = [
  {
    id: "q_price_blind",
    tag: "价格盲测",
    question: "同样写一封催客户结尾款的高情商微信消息，下面两款模型你觉得哪款每百万字只要 ¥1 左右？",
    options: [
      { key: "A", label: "回复 A：『王总您好，项目上线满两周运行稳定，财务月底核账麻烦确认一下尾款节点，随时配合。』", isCorrect: true },
      { key: "B", label: "回复 B：『尊敬的王总，感谢您一直以来对我们团队的信任与支持！谨此致信提醒您处理尾款事宜...』", isCorrect: false }
    ],
    explain: "答案是 A！现在国产高性价比开源模型（如 Qwen4 / DeepSeek V4）写日常中文商务沟通已经非常地道自然，费用不到海外顶配旗舰的 1/30，没必要杀鸡用牛刀。"
  },
  {
    id: "q_catch_halluc",
    tag: "抓出 AI 瞎编",
    question: "下面 3 句关于大模型的『科普』里，哪 1 句是 AI 一本正经编出来的假话？",
    options: [
      { key: "A", label: "大模型输出比输入贵 4 到 5 倍，是因为输出必须逐字串行重读参数", isCorrect: false },
      { key: "B", label: "开启 1M 超长上下文后，AI 对 100 万字里的每一个字记忆精准度完全一致", isCorrect: true },
      { key: "C", label: "MoE 架构让万亿参数模型每次只唤醒一小部分专家，大幅拉低推理成本", isCorrect: false }
    ],
    explain: "B 是典型幻觉！大模型的长文记忆呈『U 形曲线』，开头和结尾记得最牢，中段存在注意力低谷，所以重要指令一定要放在首尾。"
  },
  {
    id: "q_rag_vs_ft",
    tag: "架构省钱局",
    question: "公司每周都会更新 200 页最新产品报价单，想让 AI 客服准确回答客户报价，最该选哪条路线？",
    options: [
      { key: "A", label: "每周花几千元重新『微调 (Fine-tuning)』一遍模型权重", isCorrect: false },
      { key: "B", label: "搭一套『RAG 外挂知识库』，每周直接替换最新 PDF 即可", isCorrect: true },
      { key: "C", label: "直接把 200 页原文每次全粘进聊天框不加任何缓存", isCorrect: false }
    ],
    explain: "选 B！微调适合教『风格和行话』，不适合记高频变动的事实；RAG 随时替换文档秒级生效、费用极低且可标注来源页码。"
  },
  {
    id: "q_local_vram",
    tag: "显存避坑",
    question: "一台 16GB 统一内存的 MacBook Pro 想在断网环境下离线流畅跑模型，下面哪个不会直接爆内存？",
    options: [
      { key: "A", label: "DeepSeek-R1 671B 满血 FP16 原版", isCorrect: false },
      { key: "B", label: "7B ~ 14B 经过 INT4 量化压缩的开源模型", isCorrect: true },
      { key: "C", label: "405B 全精度开源旗舰模型", isCorrect: false }
    ],
    explain: "选 B！INT4 量化可把显存占用压缩约 4 倍，16GB 笔记本流畅跑 7B 到 14B 量化版非常轻松；671B 满血版需要 670GB 以上显存集群。"
  }
];

state.quizState = { idx: 0, answers: {} };

function loadQuizState() {
  try {
    const raw = localStorage.getItem(QUIZ_STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      if (p && typeof p === "object") state.quizState = { idx: Number(p.idx || 0), answers: p.answers || {} };
    }
  } catch (_) {}
}

function saveQuizState() {
  try { localStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(state.quizState)); } catch (_) {}
}

function getQuizStats() {
  const ans = state.quizState.answers || {};
  let total = 0, correct = 0;
  DAILY_QUIZ_BANK.forEach(q => {
    if (ans[q.id]) {
      total++;
      const opt = q.options.find(o => o.key === ans[q.id]);
      if (opt && opt.isCorrect) correct++;
    }
  });
  return { total, correct, all: DAILY_QUIZ_BANK.length };
}

function renderDailyChallengeStrip() {
  const strip = document.getElementById("dailyChallengeStrip");
  if (!strip) return;
  const st = getQuizStats();
  strip.innerHTML = `
    <div style="display:flex;align-items:center;gap:8px;min-width:0;">
      <span class="dc-dot-badge">30s</span>
      <div style="min-width:0;">
        <strong style="font-size:12.4px;color:var(--ink-1);display:block;">今日 AI 眼力盲测挑战</strong>
        <span style="font-size:10.8px;color:var(--ink-3);display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${st.total > 0 ? `已答 ${st.total}/${st.all} 题 · 答对 ${st.correct} 题，点此继续赢群战绩卡` : "4 题抓幻觉、猜模型价差，30 秒出战绩卡"}</span>
      </div>
    </div>
    <span class="section-link" style="flex-shrink:0;">${st.total >= st.all ? "看战绩 ›" : "去挑战 ›"}</span>
  `;
}

function openDailyChallengeSheet() {
  const renderSheet = () => {
    const idx = Math.max(0, Math.min(DAILY_QUIZ_BANK.length - 1, state.quizState.idx));
    const q = DAILY_QUIZ_BANK[idx];
    const picked = state.quizState.answers[q.id] || "";
    const st = getQuizStats();
    const beatPct = st.total === 0 ? 60 : Math.min(98, 52 + st.correct * 11);

    openSheet(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <span class="badge badge-emerald">每日 30 秒挑战 · ${esc(q.tag)}</span>
        <span class="tabular" style="font-size:11px;color:var(--ink-3);">第 ${idx + 1} / ${DAILY_QUIZ_BANK.length} 题 · 已对 ${st.correct} 题</span>
      </div>
      <h3 style="font-size:15px;line-height:1.45;color:var(--ink-1);margin-bottom:10px;">${esc(q.question)}</h3>

      <div style="display:flex;flex-direction:column;gap:7px;">
        ${q.options.map(opt => {
          let cls = "quiz-opt-btn";
          if (picked) {
            if (opt.isCorrect) cls += " right";
            else if (picked === opt.key) cls += " wrong";
          }
          return `
            <button type="button" class="${cls}" data-quiz-pick="${esc(opt.key)}" ${picked ? "disabled" : ""}>
              <span class="quiz-opt-key">${esc(opt.key)}</span>
              <span>${esc(opt.label)}</span>
            </button>`;
        }).join("")}
      </div>

      ${picked ? `
        <div class="detail-block" style="margin-top:10px;background:var(--brand-soft);border-color:var(--brand-border);">
          <h4 style="color:var(--brand);">${q.options.find(o => o.key === picked)?.isCorrect ? "✓ 答对了！" : "✕ 差点就对！"} 3 秒原理拆解</h4>
          <p style="color:var(--ink-1);">${esc(q.explain)}</p>
        </div>
      ` : ""}

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:11px;">
        <button type="button" class="lab-act-btn" id="quizNextBtn">${idx < DAILY_QUIZ_BANK.length - 1 ? "下一题 ›" : "从第 1 题重玩"}</button>
        <button type="button" class="lab-act-btn primary" id="quizShareScoreBtn" data-beat="${beatPct}">晒微信战绩卡</button>
      </div>
    `);
  };
  openDailyChallengeSheet._rerender = renderSheet;
  renderSheet();
}

function openQuizShareCardSheet(beatPct) {
  const st = getQuizStats();
  const title = st.correct >= 3 ? "AI 火眼金睛 · 避坑大师" : st.correct >= 1 ? "AI 实战进阶玩家" : "AI 探索新手";
  const shareTxt = `我在【小方格 AI】完成了今日 30 秒 AI 盲测挑战，答对 ${st.correct}/${st.all} 题，眼力击败 ${beatPct}% 玩家（${title}）！来测测你能不能一眼识破大模型幻觉？`;
  openSheet(`
    <h3 style="font-size:15px;">今日挑战微信群战绩卡</h3>
    <div style="background:#EDEDED;border-radius:12px;padding:12px;margin:10px 0;">
      <div class="wx-chat-bubble" style="margin:0 auto;">
        <div style="font-size:10px;color:#64748B;margin-bottom:5px;">小方格 AI · 每日 30 秒盲测</div>
        <strong style="font-size:14px;color:#0F6A4B;display:block;">${title}</strong>
        <div style="font-size:11.8px;color:#111822;margin:5px 0;">今日答对 <b>${st.correct} / ${st.all}</b> 题，AI 眼力击败 <b>${beatPct}%</b> 玩家！</div>
        <div style="font-size:10px;color:#838E9E;border-top:1px solid #F1F5F9;padding-top:6px;margin-top:6px;">点开免安装测一测：你能分出 1 分钱开源模型和 40 倍旗舰吗？</div>
      </div>
    </div>
    <button class="btn-block" id="copyQuizShareBtn" data-copy-raw="${esc(shareTxt)}" type="button" style="background:#07C160;">复制战绩发微信群挑战好友</button>
  `);
}

/* ================= 4. 全局事件委托 ================= */
document.addEventListener("click", e => {
  // 社区作品一键魔改同款
  const remixBtn = e.target.closest("[data-remix-project]");
  if (remixBtn) {
    e.stopPropagation();
    remixCommunityProject(remixBtn.dataset.remixProject, remixBtn.dataset.remixTitle, remixBtn.dataset.remixAuthor);
    return;
  }

  // 开源体检分享卡
  const shareHealthBtn = e.target.closest("[data-oss-share-health]");
  if (shareHealthBtn) {
    openOssHealthShareSheet(shareHealthBtn.dataset.ossShareHealth);
    return;
  }

  // 开源轻量工具一键部署成个人永久二级域名
  const deployOssBtn = e.target.closest("[data-oss-deploy-subdomain]");
  if (deployOssBtn) {
    deployOssRepoAsPermanentSubdomain(deployOssBtn.dataset.ossDeploySubdomain);
    return;
  }

  // 打开每日 30 秒盲测挑战
  if (e.target.closest("#dailyChallengeStrip, #openDailyChallengeBtn")) {
    openDailyChallengeSheet();
    return;
  }

  // 挑战选项点击
  const qPick = e.target.closest("[data-quiz-pick]");
  if (qPick) {
    const q = DAILY_QUIZ_BANK[state.quizState.idx];
    if (q && !state.quizState.answers[q.id]) {
      state.quizState.answers[q.id] = qPick.dataset.quizPick;
      saveQuizState();
      renderDailyChallengeStrip();
      if (openDailyChallengeSheet._rerender) openDailyChallengeSheet._rerender();
    }
    return;
  }

  if (e.target.id === "quizNextBtn") {
    if (state.quizState.idx < DAILY_QUIZ_BANK.length - 1) {
      state.quizState.idx += 1;
    } else {
      state.quizState.idx = 0;
      state.quizState.answers = {};
    }
    saveQuizState();
    renderDailyChallengeStrip();
    if (openDailyChallengeSheet._rerender) openDailyChallengeSheet._rerender();
    return;
  }

  if (e.target.id === "quizShareScoreBtn") {
    openQuizShareCardSheet(e.target.getAttribute("data-beat") || "85");
    return;
  }

  if (e.target.id === "copyQuizShareBtn" || e.target.id === "copyOssHealthTxtBtn") {
    const raw = e.target.getAttribute("data-copy-raw") || "";
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(raw).catch(() => {});
    closeSheet();
    showToast("已复制到微信剪贴板，快去发群吧！");
    return;
  }
});

loadQuizState();
renderDailyChallengeStrip();
