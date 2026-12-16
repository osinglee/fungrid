"use strict";
/* 模块 07：应用路由控制器、全局交互事件绑定与统一动画主循环 */

const ROUTE_NAMES = {
  feed: "首页 · 认识 AI / 情报 / 模型库",
  lab: "图解 · 小白入门与全动画拆解 AI",
  playbook: "造项目 · 对话生成二级域名应用",
  community: "社区 · 帖子广场与主题社群",
  me: "我的 · 应用库与订阅通知"
};

function updateSideStatus() {
  const el = document.getElementById("sideLiveRoute");
  if (state.labOpen) {
    if (state.labType === "oss_preview") {
      el.textContent = "沙箱预览：" + (state.ossFullNamePreview || "GitHub 开源项目");
    } else if (state.labType === "clawd_preview") {
      el.textContent = "应用预览：" + ((state.clawdSession && state.clawdSession.title) || "二级域名应用");
    } else if (state.labType === "model_detail") {
      const m = getModelById(state.detailModelId);
      el.textContent = "档案：" + (m ? m.name : "模型详情");
    } else {
      const map = { thinking: "关卡 01 · 思考等级动画", modality: "关卡 02 · 四模态引擎", protocol: "关卡 03 · 协议演进流向", moe: "关卡 04 · MoE 与缓存" };
      el.textContent = "当前：" + (map[state.labType] || "实验室关卡");
    }
  } else {
    let label = ROUTE_NAMES[state.activeTab];
    if (state.activeTab === "feed" && state.feedSub === "intro") label = "认识 AI · 零门槛科普与职业场景";
    else if (state.activeTab === "feed" && state.feedSub === "news") label = "前沿情报 · 专题日报与发版流";
    else if (state.activeTab === "feed" && state.feedSub === "models") label = `模型库 · ${ACTIVE_CATALOG.length}款实时`;
    else if (state.activeTab === "playbook" && state.playbookSub === "oss") label = "开源试跑 · GitHub 沙箱";
    el.textContent = "当前：" + label;
  }
}

const WX_NAV_TITLES = {
  feed: "小方格 AI · 3分钟认识 AI",
  lab: "怎么跟 AI 说话 · 动态图解",
  playbook: "一句话做个小工具",
  community: "小方格 AI · 交流社区",
  me: "我的小工具与额度"
};

function switchTab(tabId) {
  // 兼容旧入口：跳 "models" 时自动定位到「情报 -> 模型库」子切页
  if (tabId === "models") {
    switchTab("feed");
    if (typeof switchFeedSubView === "function") switchFeedSubView("models");
    return;
  }
  if (state.labOpen) closeLab();
  state.activeTab = tabId;
  document.querySelectorAll(".tab-view").forEach(v => v.classList.toggle("active", v.id === "view-" + tabId));
  document.querySelectorAll(".bottom-nav .nav-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === tabId));
  document.querySelectorAll(".side-panel [data-jump-tab]").forEach(b => b.classList.toggle("active", b.dataset.jumpTab === tabId));
  const wxTitle = document.getElementById("wxNavTitle");
  if (wxTitle) {
    if (tabId === "feed" && state.feedSub === "intro") wxTitle.textContent = "小方格 AI · 3分钟认识 AI";
    else if (tabId === "feed" && state.feedSub === "models") wxTitle.textContent = "全球大模型实时比价库";
    else if (tabId === "playbook" && state.playbookSub === "oss") wxTitle.textContent = "开源试跑 · GitHub 沙箱";
    else wxTitle.textContent = WX_NAV_TITLES[tabId] || "小方格 AI";
  }
  if (tabId === "feed" && state.feedSub === "intro" && typeof renderIntroView === "function") renderIntroView();
  if (tabId === "feed" && state.feedSub === "models") { renderModelCards(); renderCalculator(); drawPkRadar(); startPkSpeedRace(); renderSvgShowcase(); renderArena(); }
  if (tabId === "lab") { renderSvg2sPlayground(); renderInlineThinkRoadSvg(); if (typeof renderJargonDict === "function") renderJargonDict(); if (typeof renderLabBasicsWidgets === "function") renderLabBasicsWidgets(); }
  if (tabId === "playbook") { state.unlockedLabs.add("playbook"); renderAllPlaybookViews(); if (typeof renderPromptMakeover === "function") renderPromptMakeover(); renderMeTab(); }
  if (tabId === "community" && typeof renderCommunityHub === "function") renderCommunityHub();
  if (tabId === "me") renderMeTab();
  updateSideStatus();
}

function switchModelsSubView(subId) {
  state.modelsSub = subId;
  document.querySelectorAll("#modelsSubNav .seg-btn").forEach(b => b.classList.toggle("active", b.dataset.msub === subId));
  document.querySelectorAll("#fsub-models > .subview-pane").forEach(p => p.classList.toggle("active", p.id === "msub-" + subId));
  if (subId === "calculator") renderCalculator();
  if (subId === "arena") { drawPkRadar(); startPkSpeedRace(); renderSvgShowcase(); renderArena(); }
}

document.querySelector(".bottom-nav").addEventListener("click", e => {
  const btn = e.target.closest("[data-tab]");
  if (btn) switchTab(btn.dataset.tab);
});

document.getElementById("modelsSubNav").addEventListener("click", e => {
  const btn = e.target.closest("[data-msub]");
  if (btn) switchModelsSubView(btn.dataset.msub);
});

const playbookSubNavEl = document.getElementById("playbookSubNav");
if (playbookSubNavEl) playbookSubNavEl.addEventListener("click", e => {
  const btn = e.target.closest("[data-psub]");
  if (btn) switchPlaybookSubView(btn.dataset.psub);
});

document.getElementById("officialPriceBtn").addEventListener("click", openOfficialSubPriceSheet);
document.getElementById("sideOfficialPriceBtn").addEventListener("click", openOfficialSubPriceSheet);

document.getElementById("digestTopicTabs").addEventListener("click", e => {
  const btn = e.target.closest("[data-dtopic]");
  if (!btn) return;
  state.digestTopic = btn.dataset.dtopic;
  document.querySelectorAll("#digestTopicTabs [data-dtopic]").forEach(b => b.classList.toggle("active", b === btn));
  renderDigest();
});

document.getElementById("copyDigestBtn").addEventListener("click", () => {
  const text = (LIVE_DIGEST_DATA[state.digestTopic] || []).join("\n");
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).catch(() => {});
  }
  showToast("已免费复制当前实时热点简报");
});

// 模型库搜索、筛选与排序（零付费墙实时生效！）
document.getElementById("dirSearchInput").addEventListener("input", e => {
  state.dirQuery = e.target.value;
  state.dirPageSize = 25;
  renderModelCards();
});

document.getElementById("dirFilterPills").addEventListener("click", e => {
  const btn = e.target.closest("[data-dfilt]");
  if (!btn) return;
  state.dirFilter = btn.dataset.dfilt;
  state.dirPageSize = 25;
  document.querySelectorAll("#dirFilterPills .mini-tag").forEach(b => b.classList.toggle("active", b === btn));
  renderModelCards();
});

const dirSortSelectEl = document.getElementById("dirSortSelect");
if (dirSortSelectEl) dirSortSelectEl.addEventListener("change", e => {
  state.dirSort = e.target.value;
  state.dirPageSize = 25;
  renderModelCards();
});

document.getElementById("dirSortPills").addEventListener("click", e => {
  const btn = e.target.closest("[data-dsort]");
  if (!btn) return;
  state.dirSort = btn.dataset.dsort;
  state.dirPageSize = 25;
  document.querySelectorAll("#dirSortPills .mini-tag").forEach(b => b.classList.toggle("active", b === btn));
  renderModelCards();
});

document.addEventListener("click", e => {
  const jumpBtn = e.target.closest("[data-jump-tab]");
  if (jumpBtn) { switchTab(jumpBtn.dataset.jumpTab); return; }

  const jumpPbBtn = e.target.closest("[data-jump-playbook]");
  if (jumpPbBtn) {
    switchTab("playbook");
    switchPlaybookSubView(jumpPbBtn.dataset.jumpPlaybook);
    return;
  }

  // 2秒/自定义时长 SVG 动画创作工坊交互
  const s2SceneBtn = e.target.closest("[data-s2scene]");
  if (s2SceneBtn) {
    state.s2Scene = s2SceneBtn.dataset.s2scene;
    state.s2CustomText = "";
    const inp = document.getElementById("svgCustomTopicInput");
    if (inp) inp.value = "";
    state.unlockedLabs.add("svg2s");
    document.querySelectorAll("#svg2sSceneTabs .mini-tag").forEach(b => b.classList.toggle("active", b === s2SceneBtn));
    renderSvg2sPlayground();
    renderMeTab();
    persistVaultToStorage();
    return;
  }
  const sColorBtn = e.target.closest("[data-scolor]");
  if (sColorBtn) {
    state.s2Color = sColorBtn.dataset.scolor;
    document.querySelectorAll("#svgColorDots .c-dot").forEach(d => d.classList.toggle("active", d === sColorBtn));
    renderSvg2sPlayground();
    return;
  }
  const s2TierBtn = e.target.closest("[data-s2tier]");
  if (s2TierBtn) {
    state.s2Tier = Number(s2TierBtn.dataset.s2tier);
    state.unlockedLabs.add("svg2s");
    document.querySelectorAll("#svg2sTierTabs .seg-btn").forEach(b => b.classList.toggle("active", b === s2TierBtn));
    renderSvg2sPlayground();
    renderMeTab();
    persistVaultToStorage();
    return;
  }
  if (e.target.id === "replay2sBtn") {
    renderSvg2sPlayground();
    showToast(`已从 0.00s 重新播放 ${Number(state.s2Dur).toFixed(1)} 秒动画`);
    return;
  }
  if (e.target.id === "copy2sPromptBtn") {
    const txt = currentGeneratedSvgObj ? currentGeneratedSvgObj.prompt : "";
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
    showToast("已复制专属生成指令，可直接发给 AI！");
    return;
  }
  if (e.target.id === "saveSvgToVaultBtn") {
    if (!currentGeneratedSvgObj) renderSvg2sPlayground();
    const nowStr = new Date().toTimeString().slice(0, 5);
    const newWork = {
      id: "work_" + Date.now(),
      title: currentGeneratedSvgObj.title,
      scene: state.s2Scene,
      customText: state.s2CustomText,
      dur: Number(state.s2Dur).toFixed(1),
      color: state.s2Color,
      tier: state.s2Tier,
      createdAt: nowStr,
      svgMarkup: currentGeneratedSvgObj.svg,
      prompt: currentGeneratedSvgObj.prompt
    };
    state.savedCreations.unshift(newWork);
    state.unlockedLabs.add("svg2s");
    persistVaultToStorage();
    renderMeTab();
    showToast(`★ 已将「${newWork.title}」保存至「我的」作品库！`);
    return;
  }
  if (e.target.id === "downloadSvgFileBtn") {
    if (!currentGeneratedSvgObj) renderSvg2sPlayground();
    downloadRawSvgFile(currentGeneratedSvgObj.svg, "fungrid-" + currentGeneratedSvgObj.title);
    showToast("已导出独立 .svg 矢量动画文件");
    return;
  }
  if (e.target.id === "saveThinkExpNoteBtn") {
    const meta = INLINE_EFFORT_META[state.inlineEffort];
    const noteItem = {
      id: "note_" + Date.now(),
      title: `思考等级实测：${meta.tag}`,
      summary: `等待 ${meta.ttft} · 脑内草稿占 ${meta.share} · 一次做对率 ${meta.acc}`,
      steps: [
        `所选思考档位：${meta.tag}`,
        `首字等待体感：${meta.ttft}，脑内草稿开销：${meta.share}，复杂题准确率：${meta.acc}`,
        "实战口诀：日常简单分类提取关掉思考秒回省钱；遇到高陷阱排期、代码修 Bug 与精致 SVG 动画设计务必开启 Medium/High 深度思考。"
      ]
    };
    state.savedNotes.unshift(noteItem);
    state.unlockedLabs.add("thinking");
    persistVaultToStorage();
    renderMeTab();
    showToast("📌 已将思考档位实验结论保存到「我的」！");
    return;
  }

  // 「我的」作品库管理操作（载入重编 / 下载 / 删除 / 查看项目方案）
  const editCreationBtn = e.target.closest("[data-edit-creation]");
  if (editCreationBtn) {
    const item = state.savedCreations.find(x => x.id === editCreationBtn.dataset.editCreation);
    if (item) {
      state.s2Scene = item.scene || "rocket";
      state.s2CustomText = item.customText || "";
      state.s2Dur = Number(item.dur || 2.0);
      state.s2Color = item.color || "#C85A1B";
      state.s2Tier = Number(item.tier !== undefined ? item.tier : 2);
      const inp = document.getElementById("svgCustomTopicInput");
      if (inp) inp.value = state.s2CustomText;
      const rng = document.getElementById("svgDurRange");
      if (rng) rng.value = state.s2Dur;
      document.querySelectorAll("#svg2sSceneTabs .mini-tag").forEach(b => b.classList.toggle("active", !state.s2CustomText && b.dataset.s2scene === state.s2Scene));
      document.querySelectorAll("#svgColorDots .c-dot").forEach(d => d.classList.toggle("active", d.dataset.scolor === state.s2Color));
      document.querySelectorAll("#svg2sTierTabs .seg-btn").forEach(b => b.classList.toggle("active", Number(b.dataset.s2tier) === state.s2Tier));
      switchTab("lab");
      renderSvg2sPlayground();
      showToast(`已载入「${item.title}」，可继续修改参数`);
    }
    return;
  }
  const dlCreationBtn = e.target.closest("[data-dl-creation]");
  if (dlCreationBtn) {
    const item = state.savedCreations.find(x => x.id === dlCreationBtn.dataset.dlCreation);
    if (item) {
      downloadRawSvgFile(item.svgMarkup, "fungrid-" + item.title);
      showToast(`已下载「${item.title}.svg」`);
    }
    return;
  }
  const delCreationBtn = e.target.closest("[data-del-creation]");
  if (delCreationBtn) {
    state.savedCreations = state.savedCreations.filter(x => x.id !== delCreationBtn.dataset.delCreation);
    persistVaultToStorage();
    renderMeTab();
    showToast("已从我的作品库移除");
    return;
  }
  const delNoteBtn = e.target.closest("[data-del-note]");
  if (delNoteBtn) {
    e.stopPropagation();
    state.savedNotes = state.savedNotes.filter(x => x.id !== delNoteBtn.dataset.delNote);
    persistVaultToStorage();
    renderMeTab();
    showToast("已移除该条实战方案记录");
    return;
  }
  const openNoteBtn = e.target.closest("[data-open-note]");
  if (openNoteBtn) {
    const nt = state.savedNotes.find(x => x.id === openNoteBtn.dataset.openNote);
    if (nt) {
      const fullTxt = (nt.steps || []).join("\n\n");
      openSheet(`
        <span class="badge badge-emerald">我的保存档案</span>
        <h3 style="font-size:15.5px;margin-top:8px;">${esc(nt.title)}</h3>
        <div style="display:flex;flex-direction:column;gap:7px;margin-top:8px;">
          ${(nt.steps || []).map(s => `<div class="detail-block" style="margin-top:0;">${esc(s)}</div>`).join("")}
        </div>
        <button class="btn-block" id="copySavedNoteSheetBtn" data-copy-raw="${esc(fullTxt)}" type="button">📋 一键复制整套方案去发给 AI</button>
      `);
    }
    return;
  }
  if (e.target.id === "copySavedNoteSheetBtn") {
    const raw = e.target.getAttribute("data-copy-raw") || "";
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(raw).catch(() => {});
    showToast("已复制整套方案内容！");
    return;
  }

  // 实战 Tab：动画学做完整项目 & 管项目交互
  const bmodeBtn = e.target.closest("[data-bmode]");
  if (bmodeBtn) {
    state.pbMode = bmodeBtn.dataset.bmode;
    document.querySelectorAll("#pbBuildModeSwitch .mps-btn").forEach(b => b.classList.toggle("active", b === bmodeBtn));
    renderBuildProjectSvg();
    return;
  }
  const pbProjBtn = e.target.closest("[data-pbproj]");
  if (pbProjBtn) {
    state.pbProj = pbProjBtn.dataset.pbproj;
    state.customProjName = "";
    const inp = document.getElementById("customProjInput");
    if (inp) inp.value = "";
    document.querySelectorAll("#pbBlueprintTabs .mini-tag").forEach(b => b.classList.toggle("active", b === pbProjBtn));
    renderBuildProjectSvg();
    return;
  }
  const bstepBtn = e.target.closest("[data-bstep]");
  if (bstepBtn) {
    state.pbMode = "step";
    state.pbStep = Number(bstepBtn.dataset.bstep);
    document.querySelectorAll("#pbBuildModeSwitch .mps-btn").forEach(b => b.classList.toggle("active", b.dataset.bmode === "step"));
    document.querySelectorAll("#pbStepButtons .s5-btn").forEach(b => b.classList.toggle("active", b === bstepBtn));
    renderBuildProjectSvg();
    return;
  }
  if (e.target.id === "pbNextStepBtn") {
    state.pbMode = "step";
    state.pbStep = (state.pbStep + 1) % 5;
    document.querySelectorAll("#pbBuildModeSwitch .mps-btn").forEach(b => b.classList.toggle("active", b.dataset.bmode === "step"));
    document.querySelectorAll("#pbStepButtons .s5-btn").forEach((b, i) => b.classList.toggle("active", i === state.pbStep));
    renderBuildProjectSvg();
    return;
  }
  if (e.target.id === "copyBuildStepPromptBtn") {
    const pName = getCurrentBuildProjName();
    const txt = BUILD_STEP_DATA[state.pbStep].prompt(pName);
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
    showToast("已复制当前步骤话术，直接发给 AI 就能开工！");
    return;
  }
  if (e.target.id === "saveProjectPlanToMeBtn") {
    const pName = getCurrentBuildProjName();
    const allSteps = BUILD_STEP_DATA.map((s, idx) => `【步骤 0${idx + 1}】${s.prompt(pName)}`);
    state.savedNotes.unshift({
      id: "plan_" + Date.now(),
      title: `实战方案：${pName} (5步全流程)`,
      summary: "包含需求反问、搭骨架、分块拼装、交叉捉虫与上线 5 句直用话术",
      steps: allSteps
    });
    state.unlockedLabs.add("playbook");
    persistVaultToStorage();
    renderMeTab();
    showToast(`★ 已将「${pName}」5步方案保存至「我的」！`);
    return;
  }
  if (e.target.id === "wbsSliceAnimBtn" || e.target.closest("#wbsInteractiveSvg")) {
    state.wbsDoneCount = (state.wbsDoneCount % 4) + 1;
    renderWbsSliceSvg();
    showToast(state.wbsDoneCount === 4 ? "🎉 4 块小积木全部验收完工！" : `已完成 ${state.wbsDoneCount}/4 块小任务积木`);
    return;
  }
  const manimBtn = e.target.closest("[data-manim]");
  if (manimBtn) {
    state.memMode = manimBtn.dataset.manim;
    document.querySelectorAll("#memAnimSwitch .mps-btn").forEach(b => b.classList.toggle("active", b === manimBtn));
    renderMemoryNoteSvg();
    return;
  }
  if (e.target.id === "approveGateAnimBtn") {
    state.gateApproved = !state.gateApproved;
    e.target.textContent = state.gateApproved ? "✓ 已抬杆放行(点此恢复)" : "🚦 点此批准抬杆";
    renderGateTrafficSvg();
    showToast(state.gateApproved ? "人工确认通过，安全门已抬杆放行！" : "已恢复红灯安全拦截门禁");
    return;
  }
  const qgoalBtn = e.target.closest("[data-qgoal]");
  if (qgoalBtn) {
    state.quickGoal = qgoalBtn.dataset.qgoal;
    document.querySelectorAll("#quickGoalTabs .mini-tag").forEach(b => b.classList.toggle("active", b === qgoalBtn));
    renderQuickStarterKit();
    return;
  }
  if (e.target.id === "copyQuickGoalBtn") {
    const txt = QUICK_GOALS[state.quickGoal].prompt;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
    showToast("已复制大白话指令，现在就能去指挥 AI！");
    return;
  }
  const kscaleBtn = e.target.closest("[data-kscale]");
  if (kscaleBtn) {
    state.costScale = kscaleBtn.dataset.kscale;
    document.querySelectorAll("#kitScaleTabs .seg-btn").forEach(b => b.classList.toggle("active", b === kscaleBtn));
    renderQuickStarterKit();
    return;
  }

  const openLabBtn = e.target.closest("[data-open-lab]");
  if (openLabBtn) { openLab(openLabBtn.dataset.openLab, openLabBtn.dataset.initMod); return; }

  const quickLabBtn = e.target.closest("[data-quick-lab]");
  if (quickLabBtn) { closeSheet(); openLab(quickLabBtn.dataset.quickLab); return; }

  const openModelBtn = e.target.closest("[data-open-model]");
  if (openModelBtn) { closeSheet(); openModelFullDetail(openModelBtn.dataset.openModel); return; }

  if (e.target.id === "toggleBioLangBtn") {
    state.showRawBio = !state.showRawBio;
    renderModelDetailOverlay();
    return;
  }
  if (e.target.id === "replayDetailSpeedBtn") {
    const curM = getModelById(state.detailModelId) || ACTIVE_CATALOG[0];
    startDetailTypingDemo(curM);
    return;
  }
  if (e.target.id === "testHallucinationBtn") {
    state.detailTrapTested = !state.detailTrapTested;
    renderModelDetailOverlay();
    const curM = getModelById(state.detailModelId) || ACTIVE_CATALOG[0];
    startDetailTypingDemo(curM);
    return;
  }
  const dtoneBtn = e.target.closest("[data-dtone]");
  if (dtoneBtn) {
    state.detailToneTopic = dtoneBtn.dataset.dtone;
    renderModelDetailOverlay();
    const curM = getModelById(state.detailModelId) || ACTIVE_CATALOG[0];
    startDetailTypingDemo(curM);
    return;
  }
  if (e.target.id === "startSpeedRaceBtn") {
    startPkSpeedRace();
    showToast("双模型实时吐字赛跑开始！");
    return;
  }
  const showTierBtn = e.target.closest("[data-showtier]");
  if (showTierBtn) {
    state.showcaseTier = showTierBtn.dataset.showtier;
    document.querySelectorAll("#showcaseTierTabs .seg-btn").forEach(b => b.classList.toggle("active", b === showTierBtn));
    renderSvgShowcase();
    return;
  }

  const starModelBtn = e.target.closest("[data-star-model]");
  if (starModelBtn) {
    const id = starModelBtn.dataset.starModel;
    if (state.starredModels.has(id)) {
      state.starredModels.delete(id);
      showToast("已取消关注该模型");
    } else {
      state.starredModels.add(id);
      showToast("已加入「我的」关注模型库");
    }
    if (state.labOpen && state.labType === "model_detail") renderModelDetailOverlay();
    renderModelCards();
    renderMeTab();
    persistVaultToStorage();
    return;
  }

  if (e.target.closest("#loadMoreModelsBtn")) {
    state.dirPageSize += 25;
    renderModelCards();
    return;
  }

  if (e.target.closest("#openApiHubBanner, #sideOpenApiHubBtn")) {
    openApiHubSheet();
    return;
  }

  if (e.target.closest("#manualResyncSheetBtn")) {
    closeSheet();
    syncLiveModelApis(true);
    return;
  }

  if (e.target.closest("#saveAaKeyBtn")) {
    const inp = document.getElementById("aaKeyInput");
    const val = inp ? inp.value.trim() : "";
    state.apiStats.aaCustomKey = val;
    try {
      if (val) localStorage.setItem("fungrid_aa_key", val);
      else localStorage.removeItem("fungrid_aa_key");
    } catch (_) {}
    closeSheet();
    syncLiveModelApis(true);
    showToast(val ? "已保存 AA API Key 并触发重拉" : "已清除自定义 Key，使用默认内嵌基准");
    return;
  }

  const sendPkBtn = e.target.closest("[data-send-pk]");
  if (sendPkBtn) {
    const id = sendPkBtn.dataset.sendPk;
    const m = getModelById(id);
    if (m && (m.isPerSec || m.isDynamicPrice)) {
      showToast("按秒视频或动态路由模型可在详情页直接对比费率");
      return;
    }
    state.pkA = m ? m.id : id;
    closeLab();
    switchTab("models");
    switchModelsSubView("arena");
    initPkSelects();
    drawPkRadar();
    showToast("已载入五维雷达对决台");
    return;
  }

  if (e.target.closest("[data-close-sheet]")) { closeSheet(); return; }

  if (e.target.closest("#openNewsHubBanner")) {
    openNewsSourcesHubSheet();
    return;
  }
  if (e.target.closest("#manualResyncNewsBtn")) {
    closeSheet();
    syncLiveHotNews(true);
    return;
  }

  const newsTrigger = e.target.closest("[data-open-news]");
  if (newsTrigger && !e.target.closest("[data-toggle-save], [data-jump-oss], [data-open-model]")) {
    const item = ACTIVE_NEWS_FEED.find(n => n.id === newsTrigger.dataset.openNews);
    if (!item) return;
    const isSaved = state.bookmarks.has(item.id);
    const summary = typeof getNewsSummary === "function" ? getNewsSummary(item) : "";
    const hasModel = item.relModelId && getModelById(item.relModelId);
    const isGithubRepo = item.sourceName === "GitHub" && /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(item.title || "");
    openSheet(`
      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
        <span style="font-size:11px;font-weight:650;color:var(--ink-3);">${esc(item.vendor)}${item.lang === "en" ? " · 英文原文" : ""}</span>
        <button class="mini-tag ${isSaved ? "active" : ""}" data-toggle-save="${esc(item.id)}" type="button">${isSaved ? "★ 已收藏" : "☆ 收藏"}</button>
      </div>
      <h3 style="font-size:16px;margin-top:8px;line-height:1.4;">${esc(item.title)}</h3>
      ${summary ? `<p style="font-size:13px;color:var(--ink-2);line-height:1.6;margin-top:8px;">${esc(summary)}</p>` : ""}
      ${item.impact ? `<div class="detail-block"><h4>为什么值得关注</h4><p>${esc(item.impact)}</p></div>` : ""}
      <div style="display:grid;grid-template-columns:${(hasModel || isGithubRepo) ? "1fr 1fr" : "1fr"};gap:8px;margin-top:12px;">
        ${item.link ? `<button class="btn-block" style="margin-top:0;" type="button" data-wx-copy-link="${esc(item.link)}">复制原文链接</button>` : ""}
        ${isGithubRepo ? `<button class="btn-block" style="margin-top:0;background:var(--emerald)" type="button" data-jump-oss="${esc(item.title)}">⚡ 试跑与分析仓库</button>` : ""}
        ${hasModel ? `<button class="btn-block" style="margin-top:0;background:var(--emerald)" type="button" data-open-model="${esc(item.relModelId)}">${esc(item.relModelText || "查看模型参数")}</button>` : ""}
      </div>
    `);
    return;
  }

  const saveBtn = e.target.closest("[data-toggle-save]");
  if (saveBtn) {
    const id = saveBtn.dataset.toggleSave;
    if (state.bookmarks.has(id)) { state.bookmarks.delete(id); saveBtn.classList.remove("active"); saveBtn.textContent = "☆ 收藏"; }
    else { state.bookmarks.add(id); saveBtn.classList.add("active"); saveBtn.textContent = "★ 已藏"; showToast("已收藏至「我的」追踪台"); }
    renderNewsFeed(); renderMeTab(); persistVaultToStorage();
    if (saveBtn.closest("#modalSheet")) { saveBtn.classList.toggle("active", state.bookmarks.has(id)); saveBtn.textContent = state.bookmarks.has(id) ? "★ 已收藏" : "☆ 收藏"; }
    return;
  }

  const sheetVsubBtn = e.target.closest("[data-sheet-vsub]");
  if (sheetVsubBtn) {
    const vk = sheetVsubBtn.dataset.sheetVsub;
    state.vendorSubs[vk] = !state.vendorSubs[vk];
    sheetVsubBtn.classList.toggle("active", state.vendorSubs[vk]);
    sheetVsubBtn.textContent = state.vendorSubs[vk] ? "🔔 已订提醒" : "+ 订阅厂商";
    renderMeTab(); return;
  }

  const vsubToggle = e.target.closest("[data-vsub]");
  if (vsubToggle) {
    const vk = vsubToggle.dataset.vsub;
    state.vendorSubs[vk] = !state.vendorSubs[vk];
    renderMeTab();
    persistVaultToStorage();
    showToast(state.vendorSubs[vk] ? "已开启发版推送提醒" : "已关闭推送提醒");
    return;
  }

  const eraBtn = e.target.closest("[data-era-idx]");
  if (eraBtn) {
    state.unlockedLabs.add("history"); renderMeTab();
    const era = ERA_DATA[Number(eraBtn.dataset.eraIdx)];
    openSheet(`<span class="badge badge-amber">AI 演进奇点 · ${era.year}</span><h3 style="font-size:16px;margin-top:8px;">${era.title}</h3><div class="detail-block"><h4>这一步跨过了什么底层障碍？</h4><p>${era.detail}</p></div><button class="btn-block" type="button" data-close-sheet="1">已点亮历史奇点</button>`);
    return;
  }

  const mapGoBtn = e.target.closest("[data-map-go]");
  if (mapGoBtn) {
    const act = mapGoBtn.dataset.mapGo; closeSheet();
    if (act === "svg2s_tab") { switchTab("lab"); state.unlockedLabs.add("svg2s"); renderMeTab(); }
    else if (act === "playbook_tab") { switchTab("playbook"); }
    else if (act === "history_tab") { switchTab("lab"); state.unlockedLabs.add("history"); renderMeTab(); }
    else openLab(act);
    return;
  }

  const voteBtn = e.target.closest("[data-vote]");
  if (voteBtn) {
    const pick = voteBtn.dataset.vote, r = ARENA_ROUNDS[state.arenaIdx];
    if (!state.arenaVoted && pick === r.winner) state.arenaWinCount++;
    state.arenaVoted = pick; renderArena(); renderMeTab();
    showToast(pick === r.winner ? "眼光精准！胜场 +1" : "已揭晓真身与成本差距");
    return;
  }

  const ltaskBtn = e.target.closest("[data-ltask]");
  if (ltaskBtn) { state.labThinkTask = ltaskBtn.dataset.ltask; renderLabOverlayContent(); return; }
  const leffortBtn = e.target.closest("[data-leffort]");
  if (leffortBtn) { state.labEffort = Number(leffortBtn.dataset.leffort); renderLabOverlayContent(); return; }
  const lmodBtn = e.target.closest("[data-lmod]");
  if (lmodBtn) { state.labModMode = lmodBtn.dataset.lmod; renderLabOverlayContent(); return; }
  const ltempBtn = e.target.closest("[data-ltemp]");
  if (ltempBtn) { state.labTempHigh = ltempBtn.dataset.ltemp === "1"; renderLabModSubControls(); return; }
  const lvidBtn = e.target.closest("[data-lvid]");
  if (lvidBtn) { state.labVid3D = lvidBtn.dataset.lvid === "1"; renderLabModSubControls(); return; }
  const laudBtn = e.target.closest("[data-laud]");
  if (laudBtn) { state.labAudioNative = laudBtn.dataset.laud === "1"; renderLabModSubControls(); return; }
  const lpduelBtn = e.target.closest("[data-lpduel]");
  if (lpduelBtn) { state.labProtoDuel = lpduelBtn.dataset.lpduel; renderLabOverlayContent(); return; }
  const larchBtn = e.target.closest("[data-larch]");
  if (larchBtn) { state.labArchScene = larchBtn.dataset.larch; renderLabOverlayContent(); return; }
  const moeBtn = e.target.closest("[data-moetask]");
  if (moeBtn) { state.labMoeTask = moeBtn.dataset.moetask; renderLabOverlayContent(); return; }
  if (e.target.id === "toggleKvBtn") { state.labKvCached = !state.labKvCached; renderLabOverlayContent(); return; }
});

document.getElementById("labProgressBanner").addEventListener("click", openKnowledgeMapSheet);
document.getElementById("openKnowledgeMapCard").addEventListener("click", openKnowledgeMapSheet);

document.getElementById("appSearchForm").addEventListener("submit", e => {
  e.preventDefault();
  const q = document.getElementById("appSearchInput").value.trim();
  if (!q) { switchTab("models"); return; }
  const low = q.toLowerCase();
  if (low.includes("github.com/") || /^[a-z0-9_.-]+\/[a-z0-9_.-]+$/i.test(q) || low.includes("开源") || low.includes("沙箱") || low.includes("试跑")) {
    if (typeof jumpToOssSandbox === "function") jumpToOssSandbox(/github\.com\/|\//.test(q) ? q : "", false);
  }
  else if (low.includes("社区") || low.includes("帖子") || low.includes("社群") || low.includes("交流")) {
    switchTab("community");
  }
  else if (low.includes("mcp") || low.includes("a2a") || low.includes("协议")) { openLab("protocol"); }
  else if (low.includes("二级域名") || low.includes("clawd") || low.includes("建站") || low.includes("xmind code")) { if (typeof jumpToClawdProjectLab === "function") jumpToClawdProjectLab(""); else switchTab("lab"); }
  else if (low.includes("思考") || low.includes("effort")) { switchTab("lab"); }
  else if (low.includes("动画") || low.includes("svg") || low.includes("2秒")) { switchTab("lab"); }
  else if (low.includes("项目") || low.includes("开发") || low.includes("管理")) { switchTab("playbook"); }
  else {
    state.dirQuery = q;
    state.dirFilter = "all";
    state.dirPageSize = 25;
    switchTab("models");
    switchModelsSubView("directory");
    document.getElementById("dirSearchInput").value = q;
    renderModelCards();
    showToast(`已在 ${ACTIVE_CATALOG.length} 款模型库中检索 "${q}"`);
  }
});

document.getElementById("newsCategoryBar").addEventListener("click", e => {
  const btn = e.target.closest("[data-ncat]");
  if (!btn) return;
  state.newsCat = btn.dataset.ncat;
  document.querySelectorAll("#newsCategoryBar .mini-tag").forEach(b => b.classList.toggle("active", b === btn));
  renderNewsFeed();
});

document.getElementById("labTopicFilter").addEventListener("click", e => {
  const btn = e.target.closest("[data-lcat]");
  if (!btn) return;
  const cat = btn.dataset.lcat;
  document.querySelectorAll("#labTopicFilter .mini-tag").forEach(b => b.classList.toggle("active", b === btn));
  const advDrawer = document.getElementById("labAdvancedDrawer");
  document.querySelectorAll("#view-lab > [data-lab-group]").forEach(sec => {
    if (cat === "all") {
      sec.style.display = "block";
      if (advDrawer) advDrawer.open = false;
    } else if (cat === "advanced") {
      sec.style.display = sec.dataset.labGroup === "advanced" ? "block" : "none";
      if (advDrawer) {
        advDrawer.open = true;
        advDrawer.querySelectorAll("[data-lab-group]").forEach(sub => { sub.style.display = "block"; });
      }
    } else {
      sec.style.display = sec.dataset.labGroup === cat ? "block" : "none";
    }
  });
});

document.getElementById("inlineEffortDial").addEventListener("click", e => {
  const btn = e.target.closest("[data-ieffort]");
  if (!btn) return;
  state.inlineEffort = Number(btn.dataset.ieffort);
  state.inlineTreeProgress = 0;
  document.querySelectorAll("#inlineEffortDial .md-step").forEach(b => b.classList.toggle("active", b === btn));
  const m = INLINE_EFFORT_META[state.inlineEffort];
  document.getElementById("inlineThinkTag").textContent = m.tag;
  document.getElementById("inlineTtft").textContent = m.ttft;
  document.getElementById("inlineShare").textContent = m.share;
  document.getElementById("inlineAcc").textContent = m.acc;
  document.getElementById("inlineAcc").style.color = m.col;
  renderInlineThinkRoadSvg();
});

document.getElementById("rxTaskTabs").addEventListener("click", e => {
  const btn = e.target.closest("[data-rx]");
  if (!btn) return;
  state.rxTask = btn.dataset.rx;
  document.querySelectorAll("#rxTaskTabs .mini-tag").forEach(b => b.classList.toggle("active", b === btn));
  renderCalculator();
});

document.getElementById("curSwitch").addEventListener("click", e => {
  const btn = e.target.closest("[data-cur]");
  if (!btn) return;
  state.currency = btn.dataset.cur;
  document.querySelectorAll("#curSwitch .mps-btn").forEach(b => b.classList.toggle("active", b === btn));
  renderCalculator();
});

const BILL_PRESETS = { agent: [4.0, 0.60, 85], book: [1.0, 0.05, 0], saas: [45.0, 8.0, 75], deep: [1.2, 2.4, 40] };
document.getElementById("billPresetBar").addEventListener("click", e => {
  const btn = e.target.closest("[data-bpre]");
  if (!btn) return;
  const [i, o, c] = BILL_PRESETS[btn.dataset.bpre];
  document.getElementById("mInRange").value = i;
  document.getElementById("mOutRange").value = o;
  document.getElementById("mCacheRange").value = c;
  document.querySelectorAll("#billPresetBar .mini-tag").forEach(b => b.classList.toggle("active", b === btn));
  renderCalculator();
});

["mInRange", "mOutRange", "mCacheRange"].forEach(id => {
  document.getElementById(id).addEventListener("input", renderCalculator);
});

document.getElementById("nextArenaBtn").addEventListener("click", () => {
  state.arenaIdx = (state.arenaIdx + 1) % ARENA_ROUNDS.length;
  state.arenaVoted = null;
  renderArena();
});

document.getElementById("budgetPrefBar").addEventListener("click", e => {
  const btn = e.target.closest("[data-bpref]");
  if (!btn) return;
  state.budgetPref = btn.dataset.bpref;
  document.querySelectorAll("#budgetPrefBar .seg-btn").forEach(b => b.classList.toggle("active", b === btn));
  const notes = {
    saving: "当前策略：优先推荐 Qwen4 35B / DeepSeek V4 高性价比路线，严控输出税成本。",
    balanced: "当前策略：日常主力采用 $2/$10 均衡档配合缓存，疑难节点动态切顶配。",
    maxiq: "当前策略：优先推荐 Fable 5.2 / Opus 5.5 / Astra 顶配推理模型。"
  };
  document.getElementById("budgetPrefNote").textContent = notes[state.budgetPref];
  renderCalculator();
  showToast("已同步更新「模型库」选型处方偏好");
});

document.getElementById("toggleHotspotBtn").addEventListener("click", function () {
  const on = document.getElementById("phoneScreen").classList.toggle("hotspot-mode");
  this.classList.toggle("on", on);
  document.getElementById("hotspotText").textContent = on ? "已高亮可交互热点" : "高亮可交互热点";
});

document.getElementById("sideResyncBtn").addEventListener("click", () => {
  syncLiveModelApis(true);
  syncLiveHotNews(true);
});

document.addEventListener("keydown", e => {
  if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) return;
  const map = { "1": "feed", "2": "lab", "3": "playbook", "4": "community", "5": "me" };
  if (map[e.key]) switchTab(map[e.key]);
  if (e.key === "Escape") { closeSheet(); if (typeof closeCommunitySubPage === "function") closeCommunitySubPage(); if (state.labOpen) closeLab(); }
});

// 自由创作表单、时长滑块与自定义项目表单监听
document.getElementById("svgCreatorForm").addEventListener("submit", e => {
  e.preventDefault();
  const val = document.getElementById("svgCustomTopicInput").value.trim();
  state.s2CustomText = val;
  if (val) {
    document.querySelectorAll("#svg2sSceneTabs .mini-tag").forEach(b => b.classList.remove("active"));
  }
  state.unlockedLabs.add("svg2s");
  renderSvg2sPlayground();
  renderMeTab();
  persistVaultToStorage();
  showToast(val ? `✨ 已为你实时生成「${val}」专属 SVG 动画！` : "已刷新当前 SVG 动画");
});

document.getElementById("svgDurRange").addEventListener("input", e => {
  state.s2Dur = Number(e.target.value);
  renderSvg2sPlayground();
});

document.getElementById("customProjForm").addEventListener("submit", e => {
  e.preventDefault();
  const val = document.getElementById("customProjInput").value.trim();
  if (!val) return;
  state.customProjName = val;
  state.pbMode = "step";
  document.querySelectorAll("#pbBlueprintTabs .mini-tag").forEach(b => b.classList.remove("active"));
  renderBuildProjectSvg();
  showToast(`已将 5 步实战沙盘切换为你的项目「${val}」`);
});

/* ================= 初始化与统一动画主循环 ================= */
const hadVault = loadVaultFromStorage();
if (!hadVault || (!state.savedCreations.length && !state.savedNotes.length)) {
  const seedDemo = synthesizeCustomSvgCreation({ scene: "rocket", customText: "", dur: 2.0, color: "#0F6A4B", tier: 2 });
  state.savedCreations = [{
    id: "seed_work_1",
    title: "火箭蓄力升空 (示例作品)",
    scene: "rocket",
    customText: "",
    dur: "2.0",
    color: "#0F6A4B",
    tier: 2,
    createdAt: "示例",
    svgMarkup: seedDemo.svg,
    prompt: seedDemo.prompt
  }];
}

updateCatalogKpis();
renderLiveNewModelsRail();
renderDigest();
renderNewsFeed();
renderSvg2sPlayground();
renderInlineThinkRoadSvg();
renderAllPlaybookViews();
renderEraTimeline();
renderModelCards();
initPkSelects();
renderCalculator();
renderSvgShowcase();
renderArena();
renderMeTab();
syncLiveModelApis(false);
syncLiveHotNews(false);

const inlineTreeCanvas = document.getElementById("inlineTreeCanvas");
const svg2sProgressFill = document.getElementById("svg2sProgressFill");
const svg2sClockLabel = document.getElementById("svg2sClockLabel");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function mainLoop() {
  if (!reduceMotion) state.animTick++;
  if (state.activeTab === "lab" && !state.labOpen) {
    if (state.inlineTreeProgress < 1) state.inlineTreeProgress = Math.min(1, state.inlineTreeProgress + 0.02);
    renderTreeOnCanvas(inlineTreeCanvas, 342, 154, state.inlineEffort, state.inlineTreeProgress, state.inlineEffort <= 1);
    const durMs = Math.max(800, Number(state.s2Dur || 2) * 1000);
    const elapsed = ((performance.now() - state.s2StartAt) % durMs) / 1000;
    if (svg2sProgressFill) svg2sProgressFill.style.width = ((elapsed / (durMs / 1000)) * 100).toFixed(1) + "%";
    if (svg2sClockLabel) svg2sClockLabel.textContent = `${elapsed.toFixed(2)}s / ${Number(state.s2Dur).toFixed(2)}s`;
  }
  if (state.labOpen && !["model_detail", "oss_preview", "clawd_preview"].includes(state.labType)) {
    drawLabFullCanvas();
  }
  requestAnimationFrame(mainLoop);
}

requestAnimationFrame(mainLoop);
