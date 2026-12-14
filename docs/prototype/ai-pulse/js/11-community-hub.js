"use strict";
/* 模块 11：社区交流 · 帖子广场 + 轻社群圈子 + 仓库/作品/模型实体卡片挂载
 * 核心闭环：刷帖子 -> 点内嵌仓库/作品卡直接进沙箱试跑或预览 -> 评论点赞交流 -> 一键发帖带入仓库或项目卡片
 */

const COMMUNITY_STORAGE_KEY = "fungrid_community_posts_v1";

const COMMUNITY_CIRCLES = [
  { id: "all", label: "全部" },
  { id: "oss", label: "开源试跑" },
  { id: "showcase", label: "作品秀" },
  { id: "qa", label: "选型避坑" }
];

const COMMUNITY_GROUPS = [
  { id: "grp_oss", name: "开源项目实测交流群", members: "1,280 人", topic: "每日拆解高星 GitHub 项目、交流沙箱部署与排错", code: "FUNGRID-OSS" },
  { id: "grp_build", name: "对话造项目互助圈", members: "864 人", topic: "晒出你的二级域名应用，互相提改版建议与找种子用户", code: "FUNGRID-BUILD" },
  { id: "grp_model", name: "大模型选型省钱群", members: "2,140 人", topic: "实测各家新模型性价比、缓存配置与 Prompt 模板共享", code: "FUNGRID-LLM" }
];

const SEED_COMMUNITY_POSTS = [
  {
    id: "post_mkdn_01",
    circle: "oss",
    author: "陈知远",
    role: "全栈工程师",
    avatarBg: "#0B5E42",
    createdAt: "18分钟前",
    title: "实测微软 MarkItDown：把 12 页采购合同 PDF 洗成 Markdown 只用不到半秒",
    body: "以前做知识库最烦的就是 PDF 表格转完乱码。刚在「开源试跑」里拉起来试了三个示例文档，带合并条款和表格的合同还原度挺稳。唯一提醒：纯扫描图片版 PDF 还是得加 OCR 或丢给视觉模型。",
    attach: { type: "repo", refId: "microsoft/markitdown", title: "microsoft/markitdown", sub: "Python · MIT · ⭐ 48.6K · 可云端秒跑" },
    likes: 46,
    liked: false,
    comments: [
      { id: "c1", author: "林知夏", time: "10分钟前", text: "刚点上面卡片进沙箱跑了一遍财报表格，确实比自己写 pdfplumber 省心太多！" },
      { id: "c2", author: "阿木", time: "5分钟前", text: "补充一个踩坑：如果有带公式的学术论文，建议换 MinerU，日常办公文档 MarkItDown 足够了。" }
    ]
  },
  {
    id: "post_bu_02",
    circle: "oss",
    author: "周小北",
    role: "自动化玩家",
    avatarBg: "#C85A1B",
    createdAt: "2小时前",
    title: "用 browser-use 自动巡检竞品官网更新，比纯写爬虫抗改版强多了",
    body: "把目标页面丢进沙箱试跑了一下，它先给页面可点击元素编号再决策，不像传统 XPath 网页一改版就全挂。建议把高频巡检任务切到低价模型跑，复杂页面再切旗舰。",
    attach: { type: "repo", refId: "browser-use/browser-use", title: "browser-use/browser-use", sub: "Python · Playwright Agent · ⭐ 54.2K" },
    likes: 31,
    liked: false,
    comments: [
      { id: "c3", author: "老K", time: "1小时前", text: "遇到滑块验证码怎么处理？目前还是得人工接管吗？" },
      { id: "c4", author: "周小北", time: "45分钟前", text: "对，带验证码或强风控登录的站点别硬刚，适合公开信息巡检和内部系统填表。" }
    ]
  },
  {
    id: "post_proj_03",
    circle: "showcase",
    author: "林知夏",
    role: "产品策划",
    avatarBg: "#0B7294",
    createdAt: "昨天",
    title: "用「造项目」10 分钟搭了个客户预约看板，工作室已经在用了",
    body: "没写一行代码，先跟 AI 确认好 3 个字段，第二轮补了顶部统计条，直接发成了二级域名发给同事手机上点。大家看看还有哪些状态流转需要补的？",
    attach: { type: "project", refId: "p8k4m2xva6q", title: "客户预约与订单看板", sub: "p8k4m2xva6q.code.clawdrouter.com · v2 已上线" },
    likes: 58,
    liked: true,
    comments: [
      { id: "c5", author: "苏糖", time: "19小时前", text: "点进去试了新增预约和切状态很顺手！如果能加一个按客户名搜索框就完美了。" }
    ]
  },
  {
    id: "post_r1_04",
    circle: "qa",
    author: "张一鸣同学",
    role: "独立开发者",
    avatarBg: "#475467",
    createdAt: "2天前",
    title: "避坑分享：别盲目自己私有化部署 671B 满血模型，先看显存账单！",
    body: "本来想在仓库跑一下 DeepSeek-R1 满血版，结果在分析页一看显存门槛要 670GB+ 直接劝退。小团队或者个人直接用 Qwen4 35B / DeepSeek API + 缓存，一个月才几十块钱，省心太多。",
    attach: { type: "repo", refId: "deepseek-ai/DeepSeek-R1", title: "deepseek-ai/DeepSeek-R1", sub: "需重型 GPU · 推荐看分析或查 API 价格" },
    likes: 83,
    liked: false,
    comments: [
      { id: "c6", author: "白杨", time: "1天前", text: "太真实了，本地 16G Mac 跑个 14B 蒸馏版做离线隐私总结倒是很香。" }
    ]
  }
];

/* ================= 状态与持久化 ================= */
state.feedSub = "news"; // news | community
state.communityCircle = "all";
state.communityPosts = [];
state.activePostId = "";

function loadCommunityPosts() {
  try {
    const raw = localStorage.getItem(COMMUNITY_STORAGE_KEY);
    if (raw) {
      const arr = JSON.parse(raw);
      if (Array.isArray(arr) && arr.length) {
        state.communityPosts = arr;
        return;
      }
    }
  } catch (_) {}
  state.communityPosts = JSON.parse(JSON.stringify(SEED_COMMUNITY_POSTS));
}

function saveCommunityPosts() {
  try {
    localStorage.setItem(COMMUNITY_STORAGE_KEY, JSON.stringify(state.communityPosts.slice(0, 30)));
  } catch (_) {}
}

function switchFeedSubView(subId) {
  state.feedSub = subId;
  document.querySelectorAll("#feedSubNav [data-fsub]").forEach(b => b.classList.toggle("active", b.dataset.fsub === subId));
  document.querySelectorAll("#view-feed > .subview-pane").forEach(p => p.classList.toggle("active", p.id === "fsub-" + subId));
  const wxTitle = document.getElementById("wxNavTitle");
  if (wxTitle && state.activeTab === "feed") {
    wxTitle.textContent = subId === "intro"
      ? "小方格 AI · 3分钟认识 AI"
      : subId === "models"
        ? "全球大模型实时比价库"
        : "小方格 AI · 热点情报";
  }
  if (subId === "intro" && typeof renderIntroView === "function") renderIntroView();
  if (subId === "models") {
    if (typeof renderModelCards === "function") renderModelCards();
    if (typeof renderCalculator === "function") renderCalculator();
    if (typeof drawPkRadar === "function") drawPkRadar();
    if (typeof startPkSpeedRace === "function") startPkSpeedRace();
    if (typeof renderSvgShowcase === "function") renderSvgShowcase();
    if (typeof renderArena === "function") renderArena();
  }
  if (typeof updateSideStatus === "function") updateSideStatus();
}

function renderAttachCardHtml(att, authorName) {
  if (!att || !att.refId) return "";
  if (att.type === "repo") {
    return `
      <div class="cm-attach repo">
        <span class="cm-attach-ico">
          <svg class="icon icon-xs" viewBox="0 0 24 24"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
        </span>
        <div style="min-width:0;flex:1;">
          <span class="cm-attach-tag">GitHub 仓库</span>
          <strong>${esc(att.title || att.refId)}</strong>
          <span>${esc(att.sub || "仓库分析与隔离试跑")}</span>
        </div>
        <button type="button" class="cm-attach-cta" data-jump-oss="${esc(att.refId)}" data-oss-autorun="1">试跑</button>
      </div>`;
  }
  if (att.type === "project") {
    return `
      <div class="cm-attach proj">
        <span class="cm-attach-ico">
          <svg class="icon icon-xs" viewBox="0 0 24 24"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/></svg>
        </span>
        <div style="min-width:0;flex:1;">
          <span class="cm-attach-tag">在线应用 · 支持魔改</span>
          <strong>${esc(att.title || "在线应用")}</strong>
          <span>${esc(att.sub || "点击预览体验")}</span>
        </div>
        <div class="cm-attach-btns">
          <button type="button" class="cm-attach-cta ghost" data-clawd-open-full="${esc(att.refId)}">试玩</button>
          <button type="button" class="cm-attach-cta" data-remix-project="${esc(att.refId)}" data-remix-title="${esc(att.title || "")}" data-remix-author="${esc(authorName || "社区作者")}">魔改同款</button>
        </div>
      </div>`;
  }
  return "";
}

function renderCommunityHub() {
  const mount = document.getElementById("communityHubMount");
  if (!mount) return;
  const circle = state.communityCircle;
  const posts = state.communityPosts.filter(p => circle === "all" || p.circle === circle);

  mount.innerHTML = `
    <!-- 顶部极简导航条：左侧圈子筛选，右侧主操作发帖（去掉重复大标题，首屏更通透） -->
    <div class="cm-header-bar" data-hotspot>
      <div class="h-scroll-tags" id="communityCircleTabs" style="padding:0;flex:1;min-width:0;">
        ${COMMUNITY_CIRCLES.map(c => `
          <button class="mini-tag ${circle === c.id ? "active" : ""}" data-cm-circle="${c.id}" type="button">${c.label}</button>
        `).join("")}
      </div>
      <button class="cm-compose-btn" id="openCreatePostBtn" type="button">+ 发帖</button>
    </div>

    <!-- 轻社群横滑条（宽度精准控制，第 3 张自然露头形成滑动暗示） -->
    <div class="cm-group-rail">
      ${COMMUNITY_GROUPS.map(g => `
        <button type="button" class="card card-interactive cm-group-chip" data-open-group="${esc(g.id)}">
          <span class="cm-group-name">${esc(g.name)}</span>
          <div class="cm-group-meta">
            <span><i class="cm-live-dot"></i>${esc(g.members)}</span>
            <span>加群 ›</span>
          </div>
        </button>
      `).join("")}
    </div>

    <div class="cm-post-list">
      ${posts.length ? posts.map(p => {
        const cLabel = (COMMUNITY_CIRCLES.find(x => x.id === p.circle) || { label: "讨论" }).label;
        return `
          <article class="card cm-post-card" data-open-post="${esc(p.id)}">
            <div class="cm-post-head">
              <span class="cm-avatar" style="background:${p.avatarBg || "#0F6A4B"};">${esc(p.author.slice(0, 1))}</span>
              <div style="min-width:0;flex:1;">
                <div style="display:flex;align-items:center;gap:6px;">
                  <strong style="font-size:12.6px;color:var(--ink-1);">${esc(p.author)}</strong>
                  <span style="font-size:10.5px;color:var(--ink-3);">${esc(p.role || "成员")}</span>
                </div>
                <span style="font-size:10.5px;color:var(--ink-3);">${esc(p.createdAt)}</span>
              </div>
              <span class="cm-circle-pill">${esc(cLabel)}</span>
            </div>
            <h3 class="cm-post-title">${esc(p.title)}</h3>
            <p class="cm-post-body">${esc(p.body)}</p>
            ${renderAttachCardHtml(p.attach, p.author)}
            <div class="cm-post-foot">
              <button type="button" class="cm-act-btn ${p.liked ? "on" : ""}" data-like-post="${esc(p.id)}">
                <svg class="icon icon-xs" viewBox="0 0 24 24" style="${p.liked ? "fill:currentColor;" : ""}"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.3l7.8-7.8 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>
                <span>${p.likes}</span>
              </button>
              <button type="button" class="cm-act-btn" data-open-post="${esc(p.id)}">
                <svg class="icon icon-xs" viewBox="0 0 24 24"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
                <span>${(p.comments || []).length}</span>
              </button>
              <button type="button" class="cm-act-btn" data-share-post="${esc(p.id)}">
                <svg class="icon icon-xs" viewBox="0 0 24 24"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>
                <span>转发</span>
              </button>
            </div>
          </article>
        `;
      }).join("") : `<div class="pj-empty">该圈子暂时还没有帖子，点右上角「+ 发帖」开启第一个话题。</div>`}
    </div>
  `;
}

/* ================= 独立全屏二级页控制（发帖页 / 帖子详情页） ================= */
state.cmSubOpen = false;
state.cmSubMode = ""; // "compose" | "detail"
state.cmDraft = { circle: "oss", attachType: "none", attachRef: "", title: "", body: "" };

function closeCommunitySubPage() {
  const el = document.getElementById("cmSubPage");
  if (!el) return;
  state.cmSubOpen = false;
  state.cmSubMode = "";
  el.classList.remove("open");
  el.setAttribute("aria-hidden", "true");
}

function showCommunitySubPage(mode, html) {
  const el = document.getElementById("cmSubPage");
  if (!el) return;
  closeSheet();
  state.cmSubOpen = true;
  state.cmSubMode = mode;
  el.innerHTML = html;
  el.classList.add("open");
  el.setAttribute("aria-hidden", "false");
}

/* ================= 独立全屏页 1：帖子详情与楼层评论 ================= */
function openPostDetailSheet(postId) {
  const p = state.communityPosts.find(x => x.id === postId);
  if (!p) return;
  state.activePostId = postId;
  const render = () => {
    const cur = state.communityPosts.find(x => x.id === postId);
    if (!cur) return;
    const cLabel = (COMMUNITY_CIRCLES.find(x => x.id === cur.circle) || { label: "讨论" }).label;
    showCommunitySubPage("detail", `
      <header class="cm-sub-head">
        <button class="cm-sub-back" data-cm-sub-close="1" type="button">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
          <span>返回</span>
        </button>
        <span class="cm-sub-title">帖子详情</span>
        <button class="me-mini-btn ${cur.liked ? "primary" : ""}" data-like-post="${esc(cur.id)}" type="button">${cur.liked ? "♥" : "♡"} ${cur.likes}</button>
      </header>

      <div class="cm-sub-body" id="cmDetailScroller">
        <div class="cm-post-head" style="margin-bottom:12px;">
          <span class="cm-avatar" style="background:${cur.avatarBg || "#0F6A4B"};">${esc(cur.author.slice(0, 1))}</span>
          <div style="min-width:0;flex:1;">
            <strong style="font-size:13.4px;color:var(--ink-1);display:block;">${esc(cur.author)} <span style="font-weight:500;color:var(--ink-3);font-size:11px;">· ${esc(cur.role || "成员")}</span></strong>
            <span style="font-size:10.8px;color:var(--ink-3);">${esc(cur.createdAt)}</span>
          </div>
          <span class="cm-circle-pill">${esc(cLabel)}</span>
        </div>

        <h2 style="font-size:17px;font-weight:750;line-height:1.42;color:var(--ink-1);">${esc(cur.title)}</h2>
        <p style="font-size:13.4px;color:var(--ink-2);line-height:1.68;margin:10px 0 12px;white-space:pre-wrap;">${esc(cur.body)}</p>
        ${renderAttachCardHtml(cur.attach, cur.author)}

        <div style="font-size:12px;font-weight:700;color:var(--ink-3);margin:18px 0 10px;padding-top:14px;border-top:1px solid var(--line);">全部评论 (${(cur.comments || []).length})</div>
        <div class="cm-comment-list" style="max-height:none;">
          ${(cur.comments || []).length ? cur.comments.map(c => `
            <div class="cm-comment-item">
              <div style="display:flex;justify-content:space-between;font-size:11.2px;margin-bottom:4px;">
                <strong style="color:var(--ink-1);">${esc(c.author)}</strong>
                <span style="color:var(--ink-3);">${esc(c.time)}</span>
              </div>
              <p style="font-size:12.6px;color:var(--ink-2);line-height:1.52;">${esc(c.text)}</p>
            </div>
          `).join("") : `<div style="font-size:12px;color:var(--ink-3);padding:10px 0;">还没有评论，写下第一条回复吧。</div>`}
        </div>
      </div>

      <div class="cm-detail-foot">
        <form class="cm-detail-form" id="cmCommentForm" data-post-id="${esc(cur.id)}">
          <input id="cmCommentInput" type="text" placeholder="写下你的实测反馈、建议或提问..." autocomplete="off" />
          <button class="cm-sub-submit" type="submit">发送</button>
        </form>
      </div>
    `);
  };
  openPostDetailSheet._rerender = render;
  render();
}

/* ================= 独立全屏页 2：发布新帖（彻底告别小弹窗） ================= */
function renderComposePostPage() {
  const d = state.cmDraft;
  const repos = state.ossRepos || [];
  const projs = state.projects || [];

  let attachPickerHtml = "";
  if (d.attachType === "repo") {
    if (!d.attachRef && repos.length) d.attachRef = repos[0].fullName;
    attachPickerHtml = `
      <div class="cm-attach-picker">
        ${repos.slice(0, 5).map(r => {
          const on = d.attachRef === r.fullName;
          return `
            <button type="button" class="cm-attach-opt ${on ? "active" : ""}" data-draft-ref="${esc(r.fullName)}">
              <div style="min-width:0;">
                <strong>${esc(r.fullName)}</strong>
                <span>${esc(r.language)} · ★ ${Number(r.stars || 0).toLocaleString()} · ${esc(r.runnableLabel)}</span>
              </div>
              <em>${on ? "✓" : ""}</em>
            </button>`;
        }).join("")}
      </div>`;
  } else if (d.attachType === "project") {
    if (!d.attachRef && projs.length) d.attachRef = projs[0].projectId;
    attachPickerHtml = `
      <div class="cm-attach-picker">
        ${projs.map(p => {
          const on = d.attachRef === p.projectId;
          return `
            <button type="button" class="cm-attach-opt ${on ? "active" : ""}" data-draft-ref="${esc(p.projectId)}">
              <div style="min-width:0;">
                <strong>${esc(p.title)}</strong>
                <span>${esc(p.projectId)}.code.clawdrouter.com</span>
              </div>
              <em>${on ? "✓" : ""}</em>
            </button>`;
        }).join("")}
      </div>`;
  }

  showCommunitySubPage("compose", `
    <header class="cm-sub-head">
      <button class="cm-sub-back" data-cm-sub-close="1" type="button">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
        <span>取消</span>
      </button>
      <span class="cm-sub-title">发布帖子</span>
      <button class="cm-sub-submit" id="cmPublishTopBtn" type="button">发布</button>
    </header>

    <div class="cm-sub-body">
      <form id="cmCreatePostForm">
        <input class="cm-editor-title" id="cmNewTitle" type="text" placeholder="输入标题（让别人一眼看懂你想聊什么）" value="${esc(d.title)}" autocomplete="off" />
        <textarea class="cm-editor-body" id="cmNewBody" placeholder="写下你的实测效果、踩坑记录、部署经验或想请大家帮忙看的点...">${esc(d.body)}</textarea>

        <div class="cm-editor-block">
          <div class="cm-editor-label"><span>发布到圈子</span><span>单选</span></div>
          <div class="cm-pill-group">
            ${[
              { id: "oss", label: "开源试跑" },
              { id: "showcase", label: "作品秀" },
              { id: "qa", label: "选型避坑" }
            ].map(c => `<button type="button" class="cm-pick-pill ${d.circle === c.id ? "active" : ""}" data-draft-circle="${c.id}">${c.label}</button>`).join("")}
          </div>
        </div>

        <div class="cm-editor-block">
          <div class="cm-editor-label"><span>挂载卡片</span><span>选填 · 点开可直接试跑或试玩</span></div>
          <div class="cm-pill-group">
            ${[
              { id: "none", label: "不挂载" },
              { id: "repo", label: "GitHub 仓库" },
              { id: "project", label: "我的在线应用" }
            ].map(a => `<button type="button" class="cm-pick-pill ${d.attachType === a.id ? "active" : ""}" data-draft-atype="${a.id}">${a.label}</button>`).join("")}
          </div>
          ${attachPickerHtml}
        </div>
      </form>
    </div>
  `);
}

function openCreatePostSheet(prefill) {
  const pf = prefill || {};
  const initKind = pf.kind || "none";
  const initRef = pf.refId || "";
  state.cmDraft = {
    circle: initKind === "project" ? "showcase" : "oss",
    attachType: initKind,
    attachRef: initRef,
    title: initKind === "repo" && initRef ? `实测 ${initRef}：使用感受与避坑记录` : "",
    body: ""
  };
  renderComposePostPage();
  setTimeout(() => {
    const el = document.getElementById(state.cmDraft.title ? "cmNewBody" : "cmNewTitle");
    if (el) el.focus();
  }, 260);
}

function submitCommunityDraftPost() {
  const titleEl = document.getElementById("cmNewTitle");
  const bodyEl = document.getElementById("cmNewBody");
  const title = titleEl ? titleEl.value.trim() : state.cmDraft.title.trim();
  const body = bodyEl ? bodyEl.value.trim() : state.cmDraft.body.trim();
  if (!title || !body) {
    showToast("请填写标题和正文内容");
    return;
  }
  let attach = null;
  if (state.cmDraft.attachType === "repo" && state.cmDraft.attachRef) {
    const refId = state.cmDraft.attachRef;
    const repo = (state.ossRepos || []).find(r => r.fullName === refId);
    attach = {
      type: "repo",
      refId,
      title: refId,
      sub: repo ? `${repo.language} · ★ ${Number(repo.stars || 0).toLocaleString()} · ${repo.runnableLabel}` : "GitHub 开源仓库"
    };
  } else if (state.cmDraft.attachType === "project" && state.cmDraft.attachRef) {
    const refId = state.cmDraft.attachRef;
    const proj = (state.projects || []).find(p => p.projectId === refId);
    if (proj) {
      attach = {
        type: "project",
        refId,
        title: proj.title,
        sub: `${proj.projectId}.code.clawdrouter.com`
      };
    }
  }

  const newPost = {
    id: "post_" + Date.now(),
    circle: state.cmDraft.circle || "oss",
    author: "林知夏",
    role: "我发布的",
    avatarBg: "#0F6A4B",
    createdAt: "刚刚",
    title,
    body,
    attach,
    likes: 1,
    liked: true,
    comments: []
  };
  state.communityPosts.unshift(newPost);
  saveCommunityPosts();
  closeCommunitySubPage();
  state.communityCircle = "all";
  switchTab("community");
  renderCommunityHub();
  showToast("帖子已发布到社区广场");
}

/* ================= 微信主题社群入群卡 ================= */
function openGroupJoinSheet(groupId) {
  const g = COMMUNITY_GROUPS.find(x => x.id === groupId) || COMMUNITY_GROUPS[0];
  const sunCode = typeof buildMiniProgramSunCodeSvg === "function" ? buildMiniProgramSunCodeSvg(74) : "";
  openSheet(`
    <span class="badge badge-emerald">微信主题交流社群</span>
    <h3 style="font-size:16px;margin-top:8px;">${esc(g.name)}</h3>
    <p style="font-size:12px;color:var(--ink-2);margin-top:4px;line-height:1.5;">${esc(g.topic)}</p>
    <div class="detail-block" style="display:flex;align-items:center;justify-content:space-between;gap:12px;background:var(--emerald-soft);border-color:var(--emerald-border);">
      <div>
        <strong style="font-size:12.5px;color:var(--emerald);display:block;">当前群成员：${esc(g.members)}</strong>
        <p style="font-size:11px;margin-top:4px;">入群暗号：<code style="font-weight:700;color:var(--ink-1);">${esc(g.code)}</code><br/>拒绝广告刷屏，鼓励带 GitHub 仓库或实测截图交流。</p>
      </div>
      ${sunCode}
    </div>
    <button class="btn-block" type="button" data-copy-group-code="${esc(g.code)}">复制入群暗号，微信添加小助手进群</button>
  `);
}

/* ================= 全局事件绑定 ================= */
document.addEventListener("input", e => {
  if (e.target.id === "cmNewTitle") state.cmDraft.title = e.target.value;
  if (e.target.id === "cmNewBody") state.cmDraft.body = e.target.value;
});

document.addEventListener("submit", e => {
  if (e.target.id === "cmCommentForm") {
    e.preventDefault();
    const pid = e.target.dataset.postId;
    const inp = document.getElementById("cmCommentInput");
    const text = inp ? inp.value.trim() : "";
    if (!text) return;
    const p = state.communityPosts.find(x => x.id === pid);
    if (!p) return;
    p.comments = p.comments || [];
    p.comments.push({ id: "c_" + Date.now(), author: "林知夏 (我)", time: "刚刚", text });
    saveCommunityPosts();
    renderCommunityHub();
    if (openPostDetailSheet._rerender) openPostDetailSheet._rerender();
    const scroller = document.getElementById("cmDetailScroller");
    if (scroller) scroller.scrollTop = scroller.scrollHeight;
    showToast("评论已发布");
    return;
  }

  if (e.target.id === "cmCreatePostForm") {
    e.preventDefault();
    submitCommunityDraftPost();
  }
});

document.addEventListener("click", e => {
  if (e.target.closest("[data-cm-sub-close]")) {
    closeCommunitySubPage();
    return;
  }
  if (e.target.closest("#cmPublishTopBtn")) {
    submitCommunityDraftPost();
    return;
  }
  const dCircle = e.target.closest("[data-draft-circle]");
  if (dCircle) {
    state.cmDraft.circle = dCircle.dataset.draftCircle;
    renderComposePostPage();
    return;
  }
  const dType = e.target.closest("[data-draft-atype]");
  if (dType) {
    state.cmDraft.attachType = dType.dataset.draftAtype;
    state.cmDraft.attachRef = "";
    renderComposePostPage();
    return;
  }
  const dRef = e.target.closest("[data-draft-ref]");
  if (dRef) {
    state.cmDraft.attachRef = dRef.dataset.draftRef;
    renderComposePostPage();
    return;
  }

  const fsubBtn = e.target.closest("#feedSubNav [data-fsub]");
  if (fsubBtn) {
    switchFeedSubView(fsubBtn.dataset.fsub);
    return;
  }

  if (e.target.closest("[data-jump-community]")) {
    switchTab("community");
    return;
  }

  const circleBtn = e.target.closest("[data-cm-circle]");
  if (circleBtn) {
    state.communityCircle = circleBtn.dataset.cmCircle;
    renderCommunityHub();
    return;
  }

  if (e.target.closest("#openCreatePostBtn")) {
    openCreatePostSheet();
    return;
  }

  const grpBtn = e.target.closest("[data-open-group]");
  if (grpBtn) {
    openGroupJoinSheet(grpBtn.dataset.openGroup);
    return;
  }

  const copyGrp = e.target.closest("[data-copy-group-code]");
  if (copyGrp) {
    const code = copyGrp.dataset.copyGroupCode || "";
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).catch(() => {});
    closeSheet();
    showToast(`已复制入群暗号 ${code}`);
    return;
  }

  const likeBtn = e.target.closest("[data-like-post]");
  if (likeBtn) {
    e.stopPropagation();
    const p = state.communityPosts.find(x => x.id === likeBtn.dataset.likePost);
    if (p) {
      p.liked = !p.liked;
      p.likes += p.liked ? 1 : -1;
      saveCommunityPosts();
      renderCommunityHub();
      if (state.cmSubOpen && state.cmSubMode === "detail" && state.activePostId === p.id && openPostDetailSheet._rerender) {
        openPostDetailSheet._rerender();
      }
    }
    return;
  }

  const shareBtn = e.target.closest("[data-share-post]");
  if (shareBtn) {
    e.stopPropagation();
    const p = state.communityPosts.find(x => x.id === shareBtn.dataset.sharePost);
    if (p) {
      const txt = `【小方格 AI 社区】${p.title} · 来一起实测交流！`;
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
      showToast("已复制帖子分享文案，可发微信好友");
    }
    return;
  }

  const openPost = e.target.closest("[data-open-post]");
  if (openPost && !e.target.closest("[data-jump-oss], [data-clawd-open-full], [data-like-post], [data-share-post]")) {
    openPostDetailSheet(openPost.dataset.openPost);
    return;
  }

  if (e.target.closest("[data-jump-oss], [data-clawd-open-full]")) {
    closeCommunitySubPage();
  }
});

/* 切换其他一级 Tab 时收起社区二级页 */
const _switchTabBeforeCm = switchTab;
switchTab = function (tabId) {
  if (tabId !== "community") closeCommunitySubPage();
  return _switchTabBeforeCm(tabId);
};

loadCommunityPosts();
renderCommunityHub();
