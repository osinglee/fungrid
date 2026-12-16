"use strict";
/* 模块 15：原型评审闭环控制器
 * 覆盖：四大身份新手引导 · 老用户/新访客空状态切换 · 微信授权登录 · 免费额度与轻量会员 · 造项目异常重试模拟 · 社区举报治理与合规说明
 */

const PERSONA_PROFILES = [
  {
    id: "teacher",
    name: "老师",
    badge: "备课与班级管理",
    desc: "85 字走心期末评语、随堂分层小测出题、班级日常记录小工具"
  },
  {
    id: "family",
    name: "家长",
    badge: "辅导与家庭日常",
    desc: "不列方程讲懂应用题、父母体检单大白话解读、全家慢游行程表"
  },
  {
    id: "office",
    name: "上班族",
    badge: "职场沟通与办公",
    desc: "流水账 10 秒变干练周报、Excel 复杂公式速查、高情商催进度"
  },
  {
    id: "student",
    name: "学生",
    badge: "刷题与论文提效",
    desc: "错题分步讲透与举一反三、读书报告提纲梳理、四六级口语陪练"
  }
];

state.userMode = "returning"; // returning | new
state.loggedIn = true;
state.freeQuotaMax = 3;
state.freeQuotaLeft = 3;
state.vipPlan = "free"; // free | pro
state.loginAgreed = true;
state.reportReason = "营销广告或引流卖课";
state.reportHidePost = true;
state.reportingPostId = "";

let returningSnapshot = null;
let pendingLoginCallback = null;
let pendingOnboardRole = typeof window.getIntroRole === "function" ? window.getIntroRole() : "teacher";

function getRoleMeta(roleId) {
  return PERSONA_PROFILES.find(r => r.id === roleId) || PERSONA_PROFILES[0];
}

/* ================= 1. 额度与会员状态同步 ================= */
function syncQuotaUI() {
  const isPro = state.vipPlan === "pro";
  const pillText = isPro ? "畅享卡 · 无限次 ›" : `免费 ${state.freeQuotaLeft}/${state.freeQuotaMax} 次 ›`;
  const pillEl = document.getElementById("pjQuotaPill");
  if (pillEl) {
    pillEl.textContent = pillText;
    pillEl.classList.toggle("warn", !isPro && state.freeQuotaLeft === 0);
    pillEl.classList.toggle("pro", isPro);
  }

  const chatHint = document.getElementById("pjChatQuotaHint");
  if (chatHint) {
    chatHint.textContent = isPro
      ? "畅享卡生效中 · 不限对话改版次数"
      : `今日免费剩余 ${state.freeQuotaLeft}/${state.freeQuotaMax} 次 · 失败不扣次数`;
  }

  const meQuota = document.getElementById("meQuotaNum");
  if (meQuota) {
    meQuota.textContent = isPro ? "无限" : `${state.freeQuotaLeft} / ${state.freeQuotaMax}`;
    meQuota.style.color = (!isPro && state.freeQuotaLeft === 0) ? "var(--coral)" : "var(--brand)";
  }

  const strip = document.getElementById("mePlanStrip");
  if (strip) {
    if (isPro) {
      strip.innerHTML = `
        <div class="me-plan-left">
          <span class="badge badge-emerald">畅享卡</span>
          <strong>已解锁无限次改版与 10 个专属链接</strong>
        </div>
        <span class="me-plan-cta">权益 ›</span>`;
    } else if (state.freeQuotaLeft === 0) {
      strip.innerHTML = `
        <div class="me-plan-left">
          <span class="badge badge-coral">额度用完</span>
          <strong>邀好友免费 +3 次，或 ¥9.9 开畅享卡</strong>
        </div>
        <span class="me-plan-cta">领次数 ›</span>`;
    } else {
      strip.innerHTML = `
        <div class="me-plan-left">
          <span class="badge badge-amber">特惠</span>
          <strong>¥9.9/月无限改版 · 邀好友免费 +3 次</strong>
        </div>
        <span class="me-plan-cta">去升级 ›</span>`;
    }
  }
}

window.checkAndGateProjectQuota = function () {
  if (state.vipPlan === "pro" || state.freeQuotaLeft > 0) return true;
  openQuotaPaywallSheet("limit");
  return false;
};

window.consumeProjectQuota = function () {
  if (state.vipPlan === "pro") return;
  state.freeQuotaLeft = Math.max(0, state.freeQuotaLeft - 1);
  syncQuotaUI();
};

function openQuotaPaywallSheet(reason) {
  const isLimit = reason === "limit" || state.freeQuotaLeft === 0;
  const isPro = state.vipPlan === "pro";
  openSheet(`
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
      <span class="badge ${isLimit && !isPro ? "badge-coral" : "badge-emerald"}">${isPro ? "当前会员生效中" : isLimit ? "今日 3 次免费生成已用完" : "免费额度与会员说明"}</span>
      <span style="font-size:11px;color:var(--ink-3);">生成失败绝不扣费</span>
    </div>
    <h3 style="font-size:16px;margin-top:8px;">${isPro ? "你已拥有轻量畅享卡无限额度" : isLimit ? "补充次数后，立刻继续刚才的小工具" : "每天免费做 3 次，高频使用可开轻量月卡"}</h3>
    <p style="font-size:12px;color:var(--ink-2);margin-top:3px;line-height:1.5;">面向老师、家长、上班族与学生的普惠定价，一杯豆浆钱解锁全月无限次改版。</p>

    <div class="quota-plan-box featured">
      <div class="quota-plan-top">
        <div>
          <strong>轻量畅享卡 · 老师与学生特惠</strong>
          <span>不限对话生成与修改次数 · 10 个专属在线小工具 · 高峰免排队</span>
        </div>
        <div class="quota-price"><b>¥9.9</b><em>/月</em></div>
      </div>
    </div>

    <div class="quota-plan-box">
      <div class="quota-plan-top">
        <div>
          <strong>日常免费版</strong>
          <span>每日 0 点自动恢复 3 次额度 · 永久保留 1 个已上线小工具</span>
        </div>
        <div class="quota-price free"><b>¥0</b></div>
      </div>
    </div>

    <div style="display:flex;flex-direction:column;gap:8px;margin-top:12px;">
      ${isPro
        ? `<button class="btn-block" type="button" data-close-sheet="1" style="margin-top:0;background:var(--brand);">继续做小工具</button>`
        : `<button class="btn-block" type="button" data-quota-act="upgrade" style="margin-top:0;background:var(--brand);">微信支付 ¥9.9 开通畅享卡 (原型模拟)</button>
           <button class="btn-block" type="button" data-quota-act="bonus" style="margin-top:0;background:var(--bg-elevated);color:var(--ink-1);border:1px solid var(--line-mid);">转发微信好友，免费领 +3 次今日额度</button>`
      }
    </div>
  `);
}
window.openQuotaPaywallSheet = openQuotaPaywallSheet;

/* ================= 2. 微信一键授权登录抽屉 ================= */
function openWechatLoginSheet(onSuccess, reasonText) {
  pendingLoginCallback = typeof onSuccess === "function" ? onSuccess : null;
  const note = reasonText || "登录后可云端保存你做的小工具、同步每日免费额度，并在手机与电脑间无缝接力。";
  const renderSheet = () => {
    openSheet(`
      <div class="wx-auth-head">
        <div class="wx-auth-logo">格</div>
        <div>
          <strong>小方格 AI · 申请微信登录</strong>
          <span>获取你的头像昵称以同步个人小工具与额度</span>
        </div>
      </div>
      <p class="wx-auth-reason">${esc(note)}</p>

      <button class="btn-block" type="button" data-wx-login-submit="wechat" style="margin-top:10px;background:#07C160;">微信一键快捷登录</button>
      <button class="btn-block" type="button" data-wx-login-submit="phone" style="margin-top:8px;background:var(--bg-elevated);color:var(--ink-1);border:1px solid var(--line-mid);">手机号安全验证登录</button>

      <label class="wx-auth-agree" id="wxAuthAgreeRow">
        <input type="checkbox" id="wxAuthAgreeChk" ${state.loginAgreed ? "checked" : ""} />
        <span>我已阅读并同意《用户服务协议》与《小程序隐私保护指引》，未注册微信号将自动创建账号</span>
      </label>
    `);
  };
  renderSheet();
}
window.openWechatLoginSheet = openWechatLoginSheet;

/* ================= 3. 四大身份新手破冰引导浮层 ================= */
function openOnboardingLayer() {
  const layer = document.getElementById("onboardLayer");
  if (!layer) return;
  pendingOnboardRole = typeof window.getIntroRole === "function" ? window.getIntroRole() : "teacher";
  renderOnboardingLayer();
  layer.classList.add("open");
  layer.setAttribute("aria-hidden", "false");
}

function closeOnboardingLayer() {
  const layer = document.getElementById("onboardLayer");
  if (!layer) return;
  layer.classList.remove("open");
  layer.setAttribute("aria-hidden", "true");
}

function renderOnboardingLayer() {
  const layer = document.getElementById("onboardLayer");
  if (!layer) return;
  layer.innerHTML = `
    <div class="onboard-card">
      <div class="onboard-top">
        <span class="in-eyebrow">首次打开 · 5 秒定制</span>
        <button type="button" class="in-text-link" data-onboard-skip="1">先随便逛逛 ›</button>
      </div>
      <h2 class="onboard-title">你平时主要用什么身份？</h2>
      <p class="onboard-sub">选一个最常遇到的日常角色，我们直接给你看拿来就能省时间的现成例子和小工具。</p>

      <div class="onboard-role-list">
        ${PERSONA_PROFILES.map(r => {
          const active = r.id === pendingOnboardRole;
          return `
            <button type="button" class="onboard-role-item ${active ? "active" : ""}" data-onboard-pick="${r.id}">
              <div class="onboard-role-main">
                <div class="onboard-role-line">
                  <strong>我是${esc(r.name)}</strong>
                  <span>${esc(r.badge)}</span>
                </div>
                <p>${esc(r.desc)}</p>
              </div>
              <em class="onboard-check">${active ? "●" : "○"}</em>
            </button>
          `;
        }).join("")}
      </div>

      <button type="button" class="btn-block" id="onboardConfirmBtn" style="margin-top:14px;background:var(--brand);">选好了，看我的专属用法</button>
    </div>
  `;
}

/* ================= 4. 老用户 vs 新访客（空状态）无损切换 ================= */
function syncMePersonaUI() {
  const roleMeta = getRoleMeta(typeof window.getIntroRole === "function" ? window.getIntroRole() : "teacher");
  const avatarEl = document.getElementById("meAvatarText");
  const nameEl = document.getElementById("meDisplayName");
  const bioEl = document.getElementById("meDisplayBio");
  const authBtn = document.getElementById("meAuthActionBtn");
  const lvlBadge = document.getElementById("meLevelBadge");
  const sideBadge = document.getElementById("sidePersonaBadge");

  if (!state.loggedIn) {
    if (avatarEl) { avatarEl.textContent = "访"; avatarEl.style.background = "#94A3B8"; }
    if (nameEl) nameEl.textContent = "未登录访客";
    if (bioEl) bioEl.textContent = `${roleMeta.name} · 登录后云端保存小工具`;
    if (authBtn) authBtn.hidden = false;
    if (lvlBadge) lvlBadge.style.display = "none";
    if (sideBadge) sideBadge.textContent = "新访客 · 空状态";
  } else {
    if (avatarEl) { avatarEl.textContent = "方"; avatarEl.style.background = ""; }
    if (nameEl) nameEl.textContent = state.userMode === "new" ? "微信用户 · 知夏" : "林知夏";
    if (bioEl) bioEl.textContent = `${roleMeta.name} · 已绑定微信`;
    if (authBtn) authBtn.hidden = true;
    if (lvlBadge) lvlBadge.style.display = "inline-flex";
    if (sideBadge) sideBadge.textContent = state.userMode === "new" ? "新用户 · 已登录" : "老用户态";
  }

  document.querySelectorAll("#sideUserModeBar [data-set-umode]").forEach(b => {
    b.classList.toggle("active", b.dataset.setUmode === state.userMode);
  });

  syncQuotaUI();
}

function setPrototypeUserMode(mode) {
  if (mode === "new") {
    if (state.userMode !== "new") {
      returningSnapshot = {
        projects: JSON.parse(JSON.stringify(state.projects || [])),
        savedCreations: JSON.parse(JSON.stringify(state.savedCreations || [])),
        savedNotes: JSON.parse(JSON.stringify(state.savedNotes || [])),
        starredModels: Array.from(state.starredModels || []),
        bookmarks: Array.from(state.bookmarks || []),
        unlockedLabs: Array.from(state.unlockedLabs || []),
        vendorSubs: JSON.parse(JSON.stringify(state.vendorSubs || {})),
        vipPlan: state.vipPlan,
        freeQuotaLeft: state.freeQuotaLeft
      };
    }
    state.userMode = "new";
    state.loggedIn = false;
    state.vipPlan = "free";
    state.freeQuotaLeft = 3;
    state.projects = [];
    state.deployedApps = [];
    state.savedCreations = [];
    state.savedNotes = [];
    state.starredModels = new Set();
    state.bookmarks = new Set();
    state.unlockedLabs = new Set();
    state.vendorSubs = { openai: false, anthropic: false, google: false, deepseek_cn: false };
    if (typeof closeProjectChat === "function") closeProjectChat();
    if (typeof renderProjectList === "function") renderProjectList();
    if (typeof renderMeTab === "function") renderMeTab();
    syncMePersonaUI();
    showToast("已切为「新访客视角」：可查看未登录态与全站空白引导态");
  } else {
    state.userMode = "returning";
    state.loggedIn = true;
    if (returningSnapshot) {
      state.projects = JSON.parse(JSON.stringify(returningSnapshot.projects));
      state.savedCreations = JSON.parse(JSON.stringify(returningSnapshot.savedCreations));
      state.savedNotes = JSON.parse(JSON.stringify(returningSnapshot.savedNotes));
      state.starredModels = new Set(returningSnapshot.starredModels);
      state.bookmarks = new Set(returningSnapshot.bookmarks);
      state.unlockedLabs = new Set(returningSnapshot.unlockedLabs);
      state.vendorSubs = JSON.parse(JSON.stringify(returningSnapshot.vendorSubs));
      state.vipPlan = returningSnapshot.vipPlan || "free";
      state.freeQuotaLeft = returningSnapshot.freeQuotaLeft ?? 3;
    }
    if (typeof syncDeployedApps === "function") syncDeployedApps();
    if (typeof renderProjectList === "function") renderProjectList();
    if (typeof renderMeTab === "function") renderMeTab();
    syncMePersonaUI();
    showToast("已恢复「老用户视角」：完整展示已有小工具与作品库");
  }
}

/* ================= 5. 社区内容举报与屏蔽治理抽屉 ================= */
function openReportPostSheet(postId) {
  const p = (state.communityPosts || []).find(x => x.id === postId);
  if (!p) return;
  state.reportingPostId = postId;
  const reasons = [
    "营销广告或引流卖课",
    "AI 编造虚假误导信息",
    "抄袭搬运他人小工具",
    "不友善或不当言论"
  ];
  const render = () => {
    openSheet(`
      <span class="badge badge-coral">社区内容安全治理</span>
      <h3 style="font-size:15.5px;margin-top:8px;">举报或屏蔽该条帖子</h3>
      <p style="font-size:11.6px;color:var(--ink-3);margin-top:3px;">对象：${esc(p.author)}《${esc(p.title.slice(0, 18))}...》</p>

      <div class="report-reason-list">
        ${reasons.map(r => `
          <button type="button" class="report-reason-item ${state.reportReason === r ? "active" : ""}" data-pick-report="${esc(r)}">
            <span>${esc(r)}</span>
            <em>${state.reportReason === r ? "●" : "○"}</em>
          </button>
        `).join("")}
      </div>

      <label class="wx-auth-agree" style="margin-top:10px;">
        <input type="checkbox" id="reportHidePostChk" ${state.reportHidePost ? "checked" : ""} />
        <span>提交后立即从我的信息流中隐藏此条内容</span>
      </label>

      <button class="btn-block" type="button" id="submitReportPostBtn" style="margin-top:10px;background:var(--coral);">提交举报</button>
    `);
  };
  openReportPostSheet._rerender = render;
  render();
}

/* ================= 6. 隐私指引与 AI 生成服务说明 ================= */
function openCompliancePolicySheet(kind) {
  if (kind === "privacy") {
    openSheet(`
      <span class="badge badge-emerald">小程序隐私保护指引</span>
      <h3 style="font-size:15.5px;margin-top:8px;">我们如何保护你的个人信息</h3>
      <div style="display:flex;flex-direction:column;gap:8px;margin-top:10px;font-size:12px;color:var(--ink-2);line-height:1.55;">
        <div class="detail-block" style="margin-top:0;"><b>1. 最小化收集原则</b>：浏览科普与图解无需登录；仅在发布在线小工具或社区发帖时申请微信基础头像昵称授权。</div>
        <div class="detail-block" style="margin-top:0;"><b>2. 敏感信息脱敏提醒</b>：老师、家长与上班族在使用 AI 写评语、看体检单或整理周报时，请勿输入真实身份证号、银行卡号或未公开内部机密。</div>
        <div class="detail-block" style="margin-top:0;"><b>3. 随时删除权</b>：你在「造项目」和「我的」中保存的所有小工具与记录，均可随时一键删除或下线。</div>
      </div>
      <button class="btn-block" type="button" data-close-sheet="1">我知道了</button>
    `);
  } else {
    openSheet(`
      <span class="badge badge-amber">生成式 AI 服务合规说明</span>
      <h3 style="font-size:15.5px;margin-top:8px;">AI 生成内容标识与使用边界</h3>
      <div style="display:flex;flex-direction:column;gap:8px;margin-top:10px;font-size:12px;color:var(--ink-2);line-height:1.55;">
        <div class="detail-block" style="margin-top:0;"><b>1. 显著生成标识</b>：本小程序内由大模型自动生成的文本示例、对话回复与网页小工具预览，均在显著位置标注「由 AI 生成」提示。</div>
        <div class="detail-block" style="margin-top:0;"><b>2. 专业领域免责边界</b>：医疗健康解读、法律合同排查与财务测算仅作日常通俗参考，不能替代执业医师、律师或会计师的专业诊断意见。</div>
        <div class="detail-block" style="margin-top:0;"><b>3. 社区共同治理</b>：发布含 AI 辅助创作的帖子将自动附带标识；发现违规或虚假内容可随时点击帖子下方「举报」反馈。</div>
      </div>
      <button class="btn-block" type="button" data-close-sheet="1">已阅读并知晓</button>
    `);
  }
}

/* ================= 7. 造项目异常分支一键演示器（供评审台秒级复现） ================= */
function runPrototypeSimulationFlow(flowName) {
  if (flowName === "quota_empty") {
    state.vipPlan = "free";
    state.freeQuotaLeft = 0;
    syncQuotaUI();
    switchTab("playbook");
    if (typeof switchPlaybookSubView === "function") switchPlaybookSubView("clawd");
    openQuotaPaywallSheet("limit");
    return;
  }

  switchTab("playbook");
  if (typeof switchPlaybookSubView === "function") switchPlaybookSubView("clawd");

  if (flowName === "vague_ask") {
    const p = createProject("日常登记表");
    state.projects.unshift(p);
    openProjectChat(p.projectId);
    renderProjectList();
    handleUserMessage("做个表");
    showToast("已触发：需求过于笼统时 AI 给出方向选项追问（不扣额度）");
    return;
  }

  if (flowName === "build_fail") {
    let p = state.projects[0];
    if (!p) {
      p = createProject("班级期末评语批量生成器");
      p.stage = "confirm";
      pushMsg(p, { role: "user", text: "做一个班级期末评语批量生成器" });
      state.projects.unshift(p);
    }
    openProjectChat(p.projectId);
    renderProjectList();
    buildProject(p, true);
    showToast("已触发：模拟算力排队超时失败，点击气泡内「立即重新生成」可恢复");
  }
}

/* ================= 8. 包装 renderMeTab 自动同步身份与额度 ================= */
if (typeof renderMeTab === "function") {
  const _origRenderMeTab = renderMeTab;
  renderMeTab = function () {
    const res = _origRenderMeTab.apply(this, arguments);
    syncMePersonaUI();
    return res;
  };
}

/* ================= 9. 全局事件委托 ================= */
document.addEventListener("change", e => {
  if (e.target.id === "wxAuthAgreeChk") state.loginAgreed = e.target.checked;
  if (e.target.id === "reportHidePostChk") state.reportHidePost = e.target.checked;
});

document.addEventListener("click", e => {
  const umodeBtn = e.target.closest("[data-set-umode]");
  if (umodeBtn) {
    setPrototypeUserMode(umodeBtn.dataset.setUmode);
    return;
  }

  if (e.target.closest("[data-open-onboard]")) {
    openOnboardingLayer();
    return;
  }
  if (e.target.closest("[data-onboard-skip]")) {
    closeOnboardingLayer();
    return;
  }
  const pickRole = e.target.closest("[data-onboard-pick]");
  if (pickRole) {
    pendingOnboardRole = pickRole.dataset.onboardPick;
    renderOnboardingLayer();
    return;
  }
  if (e.target.id === "onboardConfirmBtn") {
    if (typeof window.setIntroRole === "function") window.setIntroRole(pendingOnboardRole);
    if (typeof renderProjectList === "function") renderProjectList();
    syncMePersonaUI();
    closeOnboardingLayer();
    switchTab("feed");
    if (typeof switchFeedSubView === "function") switchFeedSubView("intro");
    const rMeta = getRoleMeta(pendingOnboardRole);
    showToast(`已为你定制「${rMeta.name}」常用场景与小工具灵感`);
    return;
  }

  if (e.target.closest("[data-open-login]") || e.target.id === "meAuthActionBtn") {
    openWechatLoginSheet(null);
    return;
  }

  const loginSubmit = e.target.closest("[data-wx-login-submit]");
  if (loginSubmit) {
    const chk = document.getElementById("wxAuthAgreeChk");
    if (chk && !chk.checked) {
      showToast("请先勾选同意《用户服务协议》与《隐私保护指引》");
      return;
    }
    state.loggedIn = true;
    closeSheet();
    syncMePersonaUI();
    if (typeof renderMeTab === "function") renderMeTab();
    showToast("微信授权登录成功，已同步免费额度");
    if (pendingLoginCallback) {
      const fn = pendingLoginCallback;
      pendingLoginCallback = null;
      fn();
    }
    return;
  }

  if (e.target.closest("[data-open-quota]")) {
    openQuotaPaywallSheet("manual");
    return;
  }

  const quotaAct = e.target.closest("[data-quota-act]");
  if (quotaAct) {
    if (quotaAct.dataset.quotaAct === "upgrade") {
      state.vipPlan = "pro";
      closeSheet();
      syncQuotaUI();
      showToast("已开通轻量畅享卡（原型模拟），解锁全月无限次生成");
    } else {
      state.freeQuotaLeft += 3;
      closeSheet();
      syncQuotaUI();
      showToast("分享成功，已免费为你增加 +3 次今日额度");
    }
    return;
  }

  const simBtn = e.target.closest("[data-sim-flow]");
  if (simBtn) {
    runPrototypeSimulationFlow(simBtn.dataset.simFlow);
    return;
  }

  const reportBtn = e.target.closest("[data-report-post]");
  if (reportBtn) {
    e.stopPropagation();
    openReportPostSheet(reportBtn.dataset.reportPost);
    return;
  }
  const pickRep = e.target.closest("[data-pick-report]");
  if (pickRep) {
    state.reportReason = pickRep.dataset.pickReport;
    if (openReportPostSheet._rerender) openReportPostSheet._rerender();
    return;
  }
  if (e.target.id === "submitReportPostBtn") {
    const pid = state.reportingPostId;
    if (state.reportHidePost && pid && Array.isArray(state.communityPosts)) {
      state.communityPosts = state.communityPosts.filter(x => x.id !== pid);
      if (typeof saveCommunityPosts === "function") saveCommunityPosts();
      if (state.cmSubOpen && state.activePostId === pid && typeof closeCommunitySubPage === "function") {
        closeCommunitySubPage();
      }
      if (typeof renderCommunityHub === "function") renderCommunityHub();
    }
    closeSheet();
    showToast("已收到举报并处理，感谢共同维护社区环境");
    return;
  }

  const polBtn = e.target.closest("[data-open-policy]");
  if (polBtn) {
    openCompliancePolicySheet(polBtn.dataset.openPolicy);
    return;
  }
});

/* 初始化同步 */
syncMePersonaUI();
