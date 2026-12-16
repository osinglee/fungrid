"use strict";
/* 模块 11：社区交流 · 帖子广场 + 轻社群圈子 + 仓库/作品/模型实体卡片挂载
 * 核心闭环：刷帖子 -> 点内嵌仓库/作品卡直接进沙箱试跑或预览 -> 评论点赞交流 -> 一键发帖带入仓库或项目卡片
 */

const COMMUNITY_STORAGE_KEY = "fungrid_community_posts_v3";

const COMMUNITY_CIRCLES = [
  { id: "all", label: "全部" },
  { id: "daily", label: "家校" },
  { id: "campus", label: "办公学习" },
  { id: "showcase", label: "小工具" },
  { id: "oss", label: "进阶" }
];

const COMMUNITY_GROUPS = [
  { id: "grp_teacher", name: "老师与家长 AI 省心群", members: "1,620 人", topic: "每日分享备课出题、期末评语、不吼娃辅导作业的现成小工具", code: "FUNGRID-EDU" },
  { id: "grp_campus", name: "上班族与学生提效圈", members: "1,390 人", topic: "周报公式、读书报告提纲、期末复习闪卡与免费工具避坑", code: "FUNGRID-WORK" },
  { id: "grp_oss", name: "进阶开发者开源实测群", members: "980 人", topic: "交流 GitHub 项目沙箱试跑、模型性价比与网页应用魔改", code: "FUNGRID-OSS" }
];

const SEED_COMMUNITY_POSTS = [
  {
    id: "post_edu_01",
    circle: "daily",
    author: "宋清禾",
    role: "小学五年级班主任",
    avatarBg: "#0F6A4B",
    createdAt: "15分钟前",
    aiAssisted: true,
    title: "期末给全班 45 个孩子写评语，用自己搭的评语小工具半小时写完了",
    body: "以前期末最怕写评语千篇一律。昨天在「造项目」里用大白话搭了个小看板，输入每个孩子的两个闪光点和一个小毛病，生成初稿后我再顺一遍细节，家长群里反馈特别暖心！",
    attach: { type: "project", refId: "p8k4m2xva6q", title: "班级评语与日常记录板", sub: "点开可在线试玩或一键魔改同款" },
    likes: 64,
    liked: false,
    comments: [
      { id: "ce1", author: "赵老师", time: "8分钟前", text: "刚点『魔改同款』改成了初中物理实验评语版，真的不用写代码，太救急了！" },
      { id: "ce2", author: "悦悦妈", time: "3分钟前", text: "难怪今年看到老师写的评语既有画面感又贴心，善用工具把时间留给孩子真好。" }
    ]
  },
  {
    id: "post_stu_02",
    circle: "campus",
    author: "陆星河",
    role: "大二经济系学生",
    avatarBg: "#0B7294",
    createdAt: "42分钟前",
    aiAssisted: true,
    title: "把宏观经济学易混概念做成了手机复习闪卡，考前排队都能刷两道",
    body: "期末背名词解释总串行，干脆让 AI 帮我把每章重点拆成勾选清单小工具，不会的留在未完成里反复刷，室友全在用我发群里的链接。",
    attach: { type: "project", refId: "p8k4m2xva6q", title: "期末考点随身打卡表", sub: "支持勾选熟练度 · 发宿舍群共享" },
    likes: 49,
    liked: false,
    comments: [
      { id: "cs1", author: "阿宁", time: "20分钟前", text: "考研政治选择题错题本也能这么搞，谢谢思路！" }
    ]
  },
  {
    id: "post_fam_03",
    circle: "daily",
    author: "许妈妈",
    role: "三年级小学生家长",
    avatarBg: "#B45309",
    createdAt: "2小时前",
    aiAssisted: false,
    title: "昨晚辅导鸡兔同笼差点急眼，照着首页的吹口哨抬腿法讲一遍娃秒懂",
    body: "以前总忍不住列方程XY，孩子越听越懵。照着「认识 AI」家长篇复制那句『不用方程用讲故事引导』去问豆包，还顺便让它出了两道蚂蚁和蜘蛛的变式题，母慈子孝收工。",
    attach: null,
    likes: 72,
    liked: true,
    comments: [
      { id: "cf1", author: "浩浩爸", time: "1小时前", text: "同款三年级！今晚回家就用吹口哨抬腿这招试试。" }
    ]
  },
  {
    id: "post_proj_03",
    circle: "showcase",
    author: "林知夏",
    role: "职场效率控",
    avatarBg: "#111822",
    createdAt: "昨天",
    aiAssisted: true,
    title: "用「造项目」10 分钟搭了个部门预约与跟进看板，小组已经在用了",
    body: "没写一行代码，先跟 AI 确认好 3 个状态字段，第二轮补了顶部统计数字，生成链接发企业微信群大家手机点开就能改状态。",
    attach: { type: "project", refId: "p8k4m2xva6q", title: "客户预约与订单看板", sub: "p8k4m2xva6q.code.clawdrouter.com · v2 已上线" },
    likes: 58,
    liked: false,
    comments: [
      { id: "c5", author: "苏糖", time: "19小时前", text: "点进去试了新增预约和切状态很顺手！再加个按名字搜索框就更齐了。" }
    ]
  },
  {
    id: "post_mkdn_01",
    circle: "oss",
    author: "陈知远",
    role: "进阶开发者",
    avatarBg: "#475467",
    createdAt: "昨天",
    aiAssisted: false,
    title: "【进阶开源】实测微软 MarkItDown：把 12 页合同 PDF 洗成干净文本不到半秒",
    body: "给喜欢折腾知识库的同学分享：在造项目底部的「进阶专区 · 开源试跑」里可以直接体验微软这个工具，带合并表格的文档还原很稳。",
    attach: { type: "repo", refId: "microsoft/markitdown", title: "microsoft/markitdown", sub: "Python · MIT · ⭐ 48.6K · 进阶沙箱秒跑" },
    likes: 46,
    liked: false,
    comments: [
      { id: "c1", author: "阿木", time: "昨天", text: "日常办公文档转格式确实省心！" }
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
          <strong>${esc(att.title || "在线小工具")}</strong>
          <span>${esc(att.sub || "在线小工具 · 支持一键改同款")}</span>
        </div>
        <div class="cm-attach-btns">
          <button type="button" class="cm-attach-cta ghost" data-clawd-open-full="${esc(att.refId)}">试玩</button>
          <button type="button" class="cm-attach-cta" data-remix-project="${esc(att.refId)}" data-remix-title="${esc(att.title || "")}" data-remix-author="${esc(authorName || "社区作者")}">同款</button>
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
                <span style="font-size:10.5px;color:var(--ink-3);">${esc(p.createdAt)}${p.aiAssisted ? " · AI 辅助生成" : ""}</span>
              </div>
              <span class="cm-circle-pill">${esc(cLabel)}</span>
              <button type="button" class="cm-more-btn" data-report-post="${esc(p.id)}" title="举报或屏蔽" aria-label="更多操作">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>
              </button>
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
        <div style="display:flex;align-items:center;gap:6px;">
          <button class="me-mini-btn" data-report-post="${esc(cur.id)}" type="button">举报</button>
          <button class="me-mini-btn ${cur.liked ? "primary" : ""}" data-like-post="${esc(cur.id)}" type="button">${cur.liked ? "♥" : "♡"} ${cur.likes}</button>
        </div>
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
              { id: "daily", label: "家校" },
              { id: "campus", label: "办公学习" },
              { id: "showcase", label: "小工具" },
              { id: "oss", label: "进阶" }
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
    circle: initKind === "project" ? "showcase" : initKind === "repo" ? "oss" : "daily",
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
    if (state.loggedIn === false && typeof window.openWechatLoginSheet === "function") {
      window.openWechatLoginSheet(() => openCreatePostSheet(), "发布社区帖子前需完成微信一键登录，维护真实友好的交流环境。");
      return;
    }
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
  if (openPost && !e.target.closest("[data-jump-oss], [data-clawd-open-full], [data-like-post], [data-share-post], [data-report-post]")) {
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
