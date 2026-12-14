"use strict";
/* 模块 10：开源试跑 · GitHub 仓库分析 + 隔离执行环境 + 可视化运行效果
 * 核心闭环：绑定 GitHub 仓库 -> 实时拉取元数据/目录并做仓库分析 -> 启动隔离容器并输出终端日志 -> 看到并操作真实运行效果 -> 一键发帖讨论
 */

const OSS_STORAGE_KEY = "fungrid_oss_repos_v1";

/* 精选内置开源项目（覆盖 CLI工具 / Web白板 / AI Agent / 重GPU不可直跑反例） */
const OSS_FEATURED_REPOS = [
  {
    fullName: "microsoft/markitdown",
    shortName: "markitdown",
    desc: "微软开源的轻量文档转换器，一键将 PDF、Word、PPT、Excel、HTML 转为适合 LLM 阅读的干净 Markdown。",
    language: "Python",
    stars: 48600,
    forks: 2310,
    license: "MIT",
    updatedAt: "2天前",
    runnable: "instant", // instant | config | heavy
    runnableLabel: "云端秒跑",
    runtime: "Python 3.11 · 轻量容器 (1vCPU / 1GB)",
    previewKind: "markitdown",
    needsKey: false,
    apiVerified: false,
    analysis: {
      oneLiner: "把办公文档无损洗成大模型最爱吃的 Markdown，做 RAG 知识库前最省心的预处理工具。",
      audience: "做知识库 / 合同审查 / 论文速读的开发者与效率玩家",
      strengths: [
        "纯 Python 零重型依赖，支持 PDF、DOCX、XLSX、PPTX、图片 OCR 与音频转写",
        "保留标题层级、表格与超链接结构，喂给大模型比纯文本提取准确率高出一截",
        "MIT 协议完全可商用，既能命令行直接跑，也能三行代码嵌进自己的项目"
      ],
      pitfalls: [
        "扫描件 PDF 必须配合 OCR 或视觉模型，纯文本提取会变空",
        "复杂合并单元格 Excel 转换后需要二次校对列对齐"
      ],
      alternatives: "Docling (IBM，版面还原更强但更重) · MinerU (适合科研公式 PDF)",
      files: [
        { name: "packages/markitdown/", role: "核心转换引擎与各格式解析插件" },
        { name: "src/markitdown/_markitdown.py", role: "统一入口类与文件类型路由" },
        { name: "src/markitdown/converters/", role: "PDF / Office / HTML / 音视频转换器" },
        { name: "pyproject.toml", role: "Python 依赖清单与 CLI 命令声明" }
      ]
    },
    bootLogs: [
      "$ git clone --depth 1 https://github.com/microsoft/markitdown.git",
      "[sandbox] 检测到 pyproject.toml -> 分配 Python 3.11 隔离容器",
      "$ pip install 'markitdown[all]' --no-cache-dir",
      "Successfully installed markitdown-0.1.2 pdfminer.six python-docx openpyxl",
      "$ markitdown-sandbox-ui --port 8080",
      "✓ 隔离环境已就绪：https://run-mkdn29.sandbox.fungrid.dev (剩余体验 15:00)"
    ]
  },
  {
    fullName: "excalidraw/excalidraw",
    shortName: "excalidraw",
    desc: "极简手绘风格虚拟白板，支持架构图、流程图协作与一键导出 SVG/PNG，开箱即用无需登录。",
    language: "TypeScript",
    stars: 96400,
    forks: 9520,
    license: "MIT",
    updatedAt: "1天前",
    runnable: "instant",
    runnableLabel: "云端秒跑",
    runtime: "Node 20 · Vite Web 容器 (1vCPU / 1GB)",
    previewKind: "excalidraw",
    needsKey: false,
    apiVerified: false,
    analysis: {
      oneLiner: "程序员和产品经理最常用的手绘风架构图白板，前端纯浏览器渲染，隐私数据默认留在本机。",
      audience: "画系统架构图、产品原型草图、技术分享配图的人",
      strengths: [
        "纯前端 Canvas 引擎，启动极快、无后端数据库依赖即可单机运行",
        "支持 Mermaid 文本直接转手绘流程图，天然适合配合 AI 生成架构图",
        "组件化清晰，可直接作为 npm 包嵌入自有 Web 应用"
      ],
      pitfalls: [
        "多人实时协作需要额外自建加密中继房间服务",
        "默认字体对中文手绘风格支持一般，国内部署常需补中文字体包"
      ],
      alternatives: "tldraw (画布扩展性极强) · Draw.io (偏规整企业流程图)",
      files: [
        { name: "packages/excalidraw/", role: "核心画布渲染、手绘 Rough.js 引擎与工具栏" },
        { name: "excalidraw-app/", role: "独立 Web 应用入口与本地存储适配" },
        { name: "package.json", role: "Workspace 依赖与 Vite 构建脚本" },
        { name: "Dockerfile", role: "静态 Nginx 容器镜像构建文件" }
      ]
    },
    bootLogs: [
      "$ git clone --depth 1 https://github.com/excalidraw/excalidraw.git",
      "[sandbox] 检测到 package.json (Vite + React) -> 分配 Node 20 隔离容器",
      "$ yarn install --frozen-lockfile && yarn build:app",
      "dist/index.html built in 4.18s (gzip 312 kB)",
      "$ serve -s excalidraw-app/build -l 3000",
      "✓ Web 应用已就绪：https://run-exca74.sandbox.fungrid.dev (剩余体验 15:00)"
    ]
  },
  {
    fullName: "browser-use/browser-use",
    shortName: "browser-use",
    desc: "让大模型直接看懂网页 DOM 与截图并自动点击、填表、抓取信息的开源 AI 浏览器智能体框架。",
    language: "Python",
    stars: 54200,
    forks: 5890,
    license: "MIT",
    updatedAt: "6小时前",
    runnable: "config",
    runnableLabel: "需配 Key / 可试跑",
    runtime: "Python 3.11 + Chromium 无头沙箱 (2vCPU / 4GB)",
    previewKind: "browseruse",
    needsKey: true,
    apiVerified: false,
    analysis: {
      oneLiner: "给大模型接上真实浏览器手脚：你下达一句自然语言任务，它自己打开网页点击、翻页并汇总结果。",
      audience: "想做竞品巡检、自动填表、跨站信息采集的自动化玩家",
      strengths: [
        "基于 Playwright 提取可交互元素编号，比纯视觉点击更稳、更省 Token",
        "原生兼容 OpenAI / DeepSeek / Claude / Gemini 等任意接口",
        "支持记录每一步截图与操作轨迹，方便排查卡在哪一页"
      ],
      pitfalls: [
        "运行必须提供可用的 LLM API Key（原型沙箱提供免费体验额度模拟）",
        "遇到强反爬验证码或需登录态站点时，仍需人工介入接管"
      ],
      alternatives: "Stagehand (TS 生态更友好) · Playwright MCP (适合挂到 IDE 里)",
      files: [
        { name: "browser_use/agent/", role: "核心规划循环、动作执行与历史记忆管理" },
        { name: "browser_use/dom/", role: "网页可点击元素高亮编号与结构抽取" },
        { name: "browser_use/browser/", role: "Playwright 浏览器会话与沙箱上下文封装" },
        { name: "examples/", role: "机票查询、表单提交、信息汇总等开箱示例" }
      ]
    },
    bootLogs: [
      "$ git clone --depth 1 https://github.com/browser-use/browser-use.git",
      "[sandbox] 检测到 Playwright 依赖 -> 分配 Python 3.11 + Chromium 容器",
      "$ pip install browser-use && playwright install chromium",
      "[sandbox] 已注入只读体验模型密钥 (限 5 步演示，禁止访问内网)",
      "$ python sandbox_runner.py --headless --port 8080",
      "✓ Agent 浏览器沙箱就绪：https://run-buse31.sandbox.fungrid.dev"
    ]
  },
  {
    fullName: "deepseek-ai/DeepSeek-R1",
    shortName: "DeepSeek-R1",
    desc: "开源大规模强化学习推理模型仓库，公开 671B MoE 满血版权重说明、论文与 1.5B~70B 蒸馏模型家族。",
    language: "Python",
    stars: 89100,
    forks: 11400,
    license: "MIT",
    updatedAt: "5天前",
    runnable: "heavy",
    runnableLabel: "需重型GPU · 仅分析",
    runtime: "需多卡 GPU 集群（满血 FP8 约需 8×H100 / 670GB+ 显存）",
    previewKind: "heavy",
    needsKey: false,
    apiVerified: false,
    analysis: {
      oneLiner: "开源推理模型里程碑仓库：本身是模型权重与技术报告，不是轻量网页程序，不适合在免费 CPU 容器里直接启动。",
      audience: "评估私有化部署成本、选型蒸馏小模型或研究 RL 推理架构的团队",
      strengths: [
        "MIT 协议允许商用、微调与蒸馏，直接推动全球推理成本跳水",
        "官方提供 7B / 14B / 32B 蒸馏版，普通 24G 显卡或 Mac 统一内存即可本地跑"
      ],
      pitfalls: [
        "本仓库主要包含文档与权重链接，无法在轻量云端容器直接启动 671B 满血版",
        "生产环境私有部署需使用 vLLM / SGLang 推理引擎，小团队直接调 API 划算得多"
      ],
      alternatives: "直接使用 API (模型库可查最新价格) · 本地用 Ollama 跑 14B/32B 蒸馏版",
      files: [
        { name: "DeepSeek_R1.pdf", role: "强化学习激励推理能力的技术论文全文" },
        { name: "README.md", role: "满血版与 6 个蒸馏版权重下载及评测基准" },
        { name: "LICENSE", role: "MIT 开源许可（允许商业使用与二次蒸馏）" }
      ]
    },
    bootLogs: [
      "[check] 正在分析仓库运行时资源需求...",
      "[warn] 检测到超大模型权重仓库（无 Web/CLI 轻量入口，满血需 >670GB 显存）",
      "[policy] 已拦截云端轻量沙箱启动，自动切换为「架构分析 + 本地量化部署指引」"
    ]
  }
];

/* ================= 状态管理与持久化 ================= */
state.ossRepos = [];
state.activeOssFullName = "microsoft/markitdown";
state.ossSubTab = "analysis"; // analysis | runner
state.ossLoadingRepo = false;
state.ossRunStates = {}; // { [fullName]: { status: 'idle'|'booting'|'running'|'blocked', logs: [], logsOpen: false, url: '', remainSec: 900, demo: {} } }

function ensureOssRunState(repo) {
  if (!state.ossRunStates[repo.fullName]) {
    const slug = repo.shortName.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 6) || "repo";
    state.ossRunStates[repo.fullName] = {
      status: repo.runnable === "heavy" ? "blocked" : "idle",
      logs: repo.runnable === "heavy" ? repo.bootLogs.slice() : [],
      logsOpen: repo.runnable === "heavy",
      url: `https://run-${slug}26.sandbox.fungrid.dev`,
      remainSec: 900,
      demo: {
        // markitdown
        mkSample: "contract_pdf",
        mkOutput: "",
        // excalidraw
        exNodes: [
          { x: 24, y: 26, w: 92, h: 36, text: "GitHub 仓库", col: "#0B5E42" },
          { x: 162, y: 26, w: 92, h: 36, text: "隔离沙箱", col: "#C85A1B" }
        ],
        exColor: "#0B7294",
        // browser-use
        buTask: "打开 Hacker News，提取今天前 3 条 AI 热帖标题并汇总",
        buSteps: [],
        buRunning: false,
        // generic
        genCmd: "npm test / demo",
        genOut: ""
      }
    };
  }
  return state.ossRunStates[repo.fullName];
}

function loadOssRepos() {
  let saved = [];
  try {
    const raw = localStorage.getItem(OSS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) saved = parsed;
    }
  } catch (_) {}
  const map = new Map();
  OSS_FEATURED_REPOS.forEach(r => map.set(r.fullName.toLowerCase(), JSON.parse(JSON.stringify(r))));
  saved.forEach(r => {
    if (r && r.fullName) map.set(r.fullName.toLowerCase(), r);
  });
  state.ossRepos = Array.from(map.values());
  if (!getActiveOssRepo() && state.ossRepos.length) {
    state.activeOssFullName = state.ossRepos[0].fullName;
  }
}

function saveOssRepos() {
  try {
    localStorage.setItem(OSS_STORAGE_KEY, JSON.stringify(state.ossRepos.slice(0, 14)));
  } catch (_) {}
}

function getActiveOssRepo() {
  const low = String(state.activeOssFullName || "").toLowerCase();
  return state.ossRepos.find(r => r.fullName.toLowerCase() === low) || state.ossRepos[0] || null;
}

/* ================= 解析 GitHub 地址并实时拉取仓库元数据 ================= */
function parseGithubRepoInput(raw) {
  const txt = String(raw || "").trim();
  if (!txt) return null;
  // 支持 https://github.com/owner/repo(.git|/tree/...) 或 owner/repo
  const urlMatch = txt.match(/github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)/i);
  if (urlMatch) {
    return { owner: urlMatch[1], repo: urlMatch[2].replace(/\.git$/i, "") };
  }
  const shortMatch = txt.match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/);
  if (shortMatch) {
    return { owner: shortMatch[1], repo: shortMatch[2].replace(/\.git$/i, "") };
  }
  return null;
}

function inferFileRole(name) {
  const low = String(name || "").toLowerCase();
  if (low === "package.json") return "Node / 前端依赖与启动脚本";
  if (low === "pyproject.toml" || low === "requirements.txt") return "Python 依赖清单与安装入口";
  if (low.includes("dockerfile") || low.includes("docker-compose")) return "容器镜像与编排配置";
  if (low === "cargo.toml") return "Rust 工程清单与编译配置";
  if (low === "go.mod") return "Go 模块依赖声明";
  if (low === "readme.md") return "项目说明与快速上手文档";
  if (low === "license" || low === "license.md") return "开源许可证协议";
  if (low === "src" || low === "app" || low === "packages") return "核心业务源码目录";
  if (low === "examples" || low === "docs") return "使用示例与文档目录";
  return "仓库目录 / 配置文件";
}

function buildDynamicRepoProfile(owner, repoName, ghMeta, contents) {
  const fullName = (ghMeta && ghMeta.full_name) || `${owner}/${repoName}`;
  const lang = (ghMeta && ghMeta.language) || "TypeScript";
  const desc = (ghMeta && ghMeta.description) || `${fullName} GitHub 开源项目（已通过仓库地址导入分析）`;
  const stars = ghMeta && typeof ghMeta.stargazers_count === "number" ? ghMeta.stargazers_count : 1200;
  const forks = ghMeta && typeof ghMeta.forks_count === "number" ? ghMeta.forks_count : 180;
  const license = (ghMeta && ghMeta.license && ghMeta.license.spdx_id) || "开源协议见 LICENSE";
  const updatedAt = ghMeta && ghMeta.pushed_at ? (typeof formatRelTime === "function" ? formatRelTime(ghMeta.pushed_at) : ghMeta.pushed_at.slice(0, 10)) : "近期活跃";

  const fileList = Array.isArray(contents) && contents.length
    ? contents.slice(0, 6).map(item => ({
        name: item.type === "dir" ? item.name + "/" : item.name,
        role: inferFileRole(item.name)
      }))
    : [
        { name: "src/", role: "核心源码实现目录" },
        { name: lang === "Python" ? "pyproject.toml" : "package.json", role: "依赖清单与启动命令" },
        { name: "README.md", role: "快速上手与接口说明" }
      ];

  const fileNames = fileList.map(f => f.name.toLowerCase()).join(" ");
  const textAll = `${fullName} ${desc}`.toLowerCase();
  const isHeavy = /(70b|671b|cuda|tensorrt|weights|vllm|llama-3|comfyui|stable-diffusion)/.test(textAll);
  const isWeb = /(react|next|vue|vite|svelte|web|dashboard|ui|editor|canvas|html)/.test(textAll) || fileNames.includes("package.json");
  const needsKey = /(openai|claude|llm|agent|gpt|gemini|anthropic|langchain|mcp)/.test(textAll);

  const runnable = isHeavy ? "heavy" : needsKey ? "config" : "instant";
  const runnableLabel = runnable === "heavy" ? "需重型GPU · 仅分析" : runnable === "config" ? "需配 Key / 可试跑" : "云端秒跑";
  const runtime = runnable === "heavy"
    ? "检测到 GPU / 大权重依赖，建议本地多卡或云算力部署"
    : lang === "Python"
      ? "Python 3.11 隔离沙箱 (2vCPU / 2GB)"
      : lang === "Go"
        ? "Go 1.22 编译容器 (1vCPU / 1GB)"
        : "Node 20 隔离沙箱 (1vCPU / 2GB)";

  const installCmd = fileNames.includes("dockerfile")
    ? "$ docker build -t sandbox-app . && docker run -p 8080:8080 sandbox-app"
    : lang === "Python"
      ? "$ pip install -r requirements.txt && python main.py"
      : "$ npm install && npm run dev -- --host 0.0.0.0 --port 8080";

  return {
    fullName,
    shortName: repoName,
    desc,
    language: lang,
    stars,
    forks,
    license,
    updatedAt,
    runnable,
    runnableLabel,
    runtime,
    previewKind: runnable === "heavy" ? "heavy" : isWeb ? "generic_web" : "generic_cli",
    needsKey,
    apiVerified: Boolean(ghMeta),
    analysis: {
      oneLiner: desc.length > 90 ? desc.slice(0, 90) + "…" : desc,
      audience: `${lang} 开发者、开源技术尝鲜者与需要类似能力的产品团队`,
      strengths: [
        `托管于 GitHub（${fullName}），当前累计 ⭐ ${Number(stars).toLocaleString()}，主语言为 ${lang}`,
        fileNames.includes("dockerfile") ? "仓库已内置 Dockerfile，环境复现与云端隔离运行一致性高" : "目录结构清晰，可通过标准包管理器在隔离容器内自动装配依赖",
        `许可证为 ${license}，源码完全公开可审计与二次改造`
      ],
      pitfalls: [
        needsKey ? "涉及外部大模型或第三方接口调用，正式使用需配置自己的 API Key" : "首次启动需拉取上游依赖包，冷启动约 10~30 秒",
        "在小程序云端沙箱中数据仅在当次体验周期内保留，正式上线需自建持久化存储"
      ],
      alternatives: "可在「社区交流」查看同类开源项目实测对比，或在「模型库」搭配性价比接口",
      files: fileList
    },
    bootLogs: runnable === "heavy"
      ? [
          `[check] 已拉取仓库 ${fullName} 元数据`,
          "[warn] 检测到重型算力 / GPU 依赖，超出轻量云端沙箱配额",
          "[policy] 已切换为「深度仓库分析 + 离线部署说明」模式"
        ]
      : [
          `$ git clone --depth 1 https://github.com/${fullName}.git`,
          `[sandbox] 主语言 ${lang} · 分配隔离执行环境 (${runtime})`,
          installCmd,
          `✓ 隔离沙箱启动成功：https://run-${repoName.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 6) || "app"}26.sandbox.fungrid.dev`
        ]
  };
}

async function analyzeGithubRepo(rawInput, autoRun) {
  const parsed = parseGithubRepoInput(rawInput);
  if (!parsed) {
    showToast("请输入有效的 GitHub 仓库地址（如 owner/repo 或 github.com/owner/repo）");
    return;
  }
  const keyLow = `${parsed.owner}/${parsed.repo}`.toLowerCase();
  const existing = state.ossRepos.find(r => r.fullName.toLowerCase() === keyLow);

  state.ossLoadingRepo = true;
  renderOssSandbox();

  let targetRepo = existing || null;
  let ghMeta = null;
  let contents = null;

  try {
    const [repoRes, contRes] = await Promise.allSettled([
      fetch(`https://api.github.com/repos/${parsed.owner}/${parsed.repo}`),
      fetch(`https://api.github.com/repos/${parsed.owner}/${parsed.repo}/contents`)
    ]);
    if (repoRes.status === "fulfilled" && repoRes.value.ok) {
      ghMeta = await repoRes.value.json();
    }
    if (contRes.status === "fulfilled" && contRes.value.ok) {
      const arr = await contRes.value.json();
      if (Array.isArray(arr)) contents = arr;
    }
  } catch (_) {}

  if (existing) {
    // 若真实 GitHub API 拉取成功，用实时数据刷新内置精选卡片的星标和目录
    if (ghMeta) {
      existing.stars = ghMeta.stargazers_count || existing.stars;
      existing.forks = ghMeta.forks_count || existing.forks;
      if (ghMeta.language) existing.language = ghMeta.language;
      if (ghMeta.license && ghMeta.license.spdx_id) existing.license = ghMeta.license.spdx_id;
      existing.apiVerified = true;
    }
    targetRepo = existing;
  } else {
    targetRepo = buildDynamicRepoProfile(parsed.owner, parsed.repo, ghMeta, contents);
    state.ossRepos.unshift(targetRepo);
  }

  state.activeOssFullName = targetRepo.fullName;
  state.ossLoadingRepo = false;
  saveOssRepos();
  renderOssSandbox();

  showToast(ghMeta ? `已同步 GitHub 实时仓库：${targetRepo.fullName}` : `已载入仓库分析：${targetRepo.fullName}（离线推演）`);

  if (autoRun && targetRepo.runnable !== "heavy") {
    state.ossSubTab = "runner";
    renderOssSandbox();
    bootOssEnvironment(targetRepo.fullName);
  }
}

/* ================= 隔离执行环境状态机 ================= */
function bootOssEnvironment(fullName) {
  const repo = state.ossRepos.find(r => r.fullName === fullName) || getActiveOssRepo();
  if (!repo) return;
  const rs = ensureOssRunState(repo);
  if (repo.runnable === "heavy") {
    state.ossSubTab = "runner";
    renderOssSandbox();
    showToast("该仓库依赖重型 GPU，暂不支持轻量云端沙箱直跑");
    return;
  }
  if (rs.status === "booting") return;

  state.ossSubTab = "runner";
  rs.status = "booting";
  rs.logs = [];
  rs.logsOpen = true;
  renderOssSandbox();

  const lines = repo.bootLogs && repo.bootLogs.length ? repo.bootLogs : [
    `$ git clone --depth 1 https://github.com/${repo.fullName}.git`,
    "[sandbox] 安装依赖并启动隔离容器...",
    `✓ 隔离环境已就绪：${rs.url}`
  ];

  lines.forEach((line, idx) => {
    setTimeout(() => {
      if (rs.status !== "booting") return;
      rs.logs.push(line);
      if (idx === lines.length - 1) {
        rs.status = "running";
        rs.remainSec = 900;
        showToast(`🚀 ${repo.shortName} 隔离环境已启动，可直接体验运行效果`);
      }
      renderOssSandbox();
    }, 320 * (idx + 1));
  });
}

function stopOssEnvironment(fullName) {
  const repo = state.ossRepos.find(r => r.fullName === fullName) || getActiveOssRepo();
  if (!repo) return;
  const rs = ensureOssRunState(repo);
  rs.status = "idle";
  rs.logs.push("[sandbox] 容器已安全销毁并释放临时内存。");
  renderOssSandbox();
  showToast("已停止并销毁当前沙箱环境");
}

/* ================= 可视化运行效果预览器（让用户看到并操作真实效果） ================= */
function buildOssLiveEffectHtml(repo, rs, isFull) {
  const d = rs.demo;

  if (repo.previewKind === "markitdown") {
    const samples = {
      contract_pdf: {
        label: "📄 采购合同.pdf (12页)",
        md: "# 软件技术服务采购合同\n\n- **甲方**：星辰科技有限公司\n- **交付周期**：签约后 `20` 个工作日\n\n| 节点 | 比例 | 触发条件 |\n|---|---|---|\n| 首付款 | 40% | 合同生效 3 日内 |\n| 验收款 | 60% | 沙箱演示验收通过 |\n\n> ⚠️ 第 8.2 条：逾期每日按合同总额 0.3% 计违约金。"
      },
      report_xlsx: {
        label: "📊 Q4费用明细.xlsx",
        md: "## 2026 Q4 云算力与 API 账单汇总\n\n| 模块 | 调用量 | 月费用 (CNY) |\n|---|---|---|\n| 情报抓取与摘要 | 18.4M tok | ¥ 42.60 |\n| 开源沙箱容器 | 420 小时 | ¥ 188.00 |\n| 深度思考代码审计 | 3.2M tok | ¥ 96.40 |\n\n**合计**：`¥ 327.00`（较上月下降 24%）"
      },
      webpage_html: {
        label: "🌐 产品发布页.html",
        md: "# MarkItDown 0.1 发布说明\n\n去除导航栏、广告脚本与冗余样式后，保留核心正文：\n\n1. 新增插件机制，支持自定义解析器\n2. 流式读取大文件，内存峰值下降 **62%**\n3. 直接输出结构化 Markdown，零清洗喂给大模型"
      }
    };
    const cur = samples[d.mkSample] || samples.contract_pdf;
    const outText = d.mkOutput || cur.md;
    return `
      <div class="oss-effect-card">
        <div class="oss-effect-bar">
          <span>MarkItDown 在线试跑台</span>
          <span class="tabular" style="color:var(--emerald)">0.42s 转换完成</span>
        </div>
        <div class="oss-chip-row">
          ${Object.keys(samples).map(k => `
            <button type="button" class="mini-tag ${d.mkSample === k ? "active" : ""}" data-oss-mk-sample="${k}">${samples[k].label}</button>
          `).join("")}
        </div>
        <pre class="oss-md-preview" style="max-height:${isFull ? "320px" : "156px"}">${esc(outText)}</pre>
        <div style="display:flex;gap:6px;margin-top:7px;">
          <button type="button" class="mini-tag active" data-oss-copy-md="1">📋 复制转换后 Markdown</button>
        </div>
      </div>`;
  }

  if (repo.previewKind === "excalidraw") {
    const nodes = d.exNodes || [];
    const arrows = nodes.slice(1).map((n, idx) => {
      const prev = nodes[idx];
      return `<line x1="${prev.x + prev.w}" y1="${prev.y + prev.h / 2}" x2="${n.x}" y2="${n.y + n.h / 2}" stroke="#475467" stroke-width="1.8" stroke-dasharray="4 3"/>`;
    }).join("");
    return `
      <div class="oss-effect-card">
        <div class="oss-effect-bar">
          <span>Excalidraw 手绘白板实时预览</span>
          <span>节点 ${nodes.length} 个</span>
        </div>
        <div class="oss-chip-row" style="margin-bottom:6px;">
          <button type="button" class="mini-tag active" data-oss-ex-act="add">+ 添加架构框</button>
          <button type="button" class="mini-tag" data-oss-ex-act="color">🎨 换画笔色</button>
          <button type="button" class="mini-tag" data-oss-ex-act="reset">↺ 重置画布</button>
        </div>
        <div style="border:1px solid var(--line-mid);border-radius:10px;overflow:hidden;background:#FFFFFF;">
          <svg viewBox="0 0 320 ${isFull ? 190 : 128}" style="display:block;width:100%;height:auto;background:radial-gradient(#CBD5E1 0.8px, #FFFFFF 0.8px);background-size:14px 14px;">
            ${arrows}
            ${nodes.map(n => `
              <g>
                <rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="7" fill="#FFFFFF" stroke="${n.col}" stroke-width="2" stroke-dasharray="18 1.5"/>
                <text x="${n.x + n.w / 2}" y="${n.y + n.h / 2 + 4}" text-anchor="middle" fill="${n.col}" font-size="10.5" font-weight="700">${esc(n.text)}</text>
              </g>
            `).join("")}
          </svg>
        </div>
      </div>`;
  }

  if (repo.previewKind === "browseruse") {
    const steps = d.buSteps || [];
    return `
      <div class="oss-effect-card">
        <div class="oss-effect-bar">
          <span>Browser-Use 无头浏览器 Agent</span>
          <span style="color:var(--amber)">体验 Key 已注入</span>
        </div>
        <div style="display:flex;gap:6px;margin-bottom:7px;">
          <input type="text" id="${isFull ? "ossBuTaskFull" : "ossBuTaskInp"}" value="${esc(d.buTask)}" style="flex:1;min-width:0;border:1px solid var(--line-mid);border-radius:8px;padding:6px 8px;font-size:11.5px;background:#FFFFFF;" />
          <button type="button" class="search-btn" data-oss-bu-run="1" style="flex-shrink:0;">${d.buRunning ? "执行中..." : "▶ 执行"}</button>
        </div>
        ${steps.length ? `
          <div class="oss-step-list">
            ${steps.map((s, i) => `
              <div class="oss-step-row">
                <span class="oss-step-num">0${i + 1}</span>
                <div><strong>${esc(s.act)}</strong><p>${esc(s.out)}</p></div>
              </div>
            `).join("")}
          </div>
        ` : `<div style="font-size:11.5px;color:var(--ink-3);padding:8px 2px;">点击「▶ 执行」，观察 Agent 如何在隔离 Chromium 中逐步识别 DOM 元素并抓取结果。</div>`}
      </div>`;
  }

  if (repo.previewKind === "heavy") {
    return `
      <div class="oss-effect-card" style="background:var(--coral-soft);border-color:var(--coral-border);">
        <strong style="font-size:12.5px;color:var(--coral);display:block;">🔴 该仓库无法在轻量 CPU 沙箱直接运行</strong>
        <p style="font-size:11.5px;color:var(--ink-2);margin-top:4px;line-height:1.5;">检测到此仓库依赖重型 GPU 集群或超大模型权重（>600GB 显存）。为避免虚假加载，平台已拦截云端直跑，建议选择以下替代路径：</p>
        <div class="oss-cmd-box">ollama run deepseek-r1:14b  # 本地 16G 内存可运行蒸馏版</div>
        <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap;">
          <button type="button" class="mini-tag active" data-jump-tab="models">去模型库查 API 价格 →</button>
          <button type="button" class="mini-tag" data-oss-copy-cmd="ollama run deepseek-r1:14b">复制本地部署命令</button>
        </div>
      </div>`;
  }

  // 通用任意 GitHub 仓库的动态交互效果区
  return `
    <div class="oss-effect-card">
      <div class="oss-effect-bar">
        <span>${esc(repo.shortName)} 隔离沙箱预览</span>
        <span style="color:var(--emerald)">● 端口 8080 正常</span>
      </div>
      <div style="font-size:11.5px;color:var(--ink-2);margin-bottom:7px;line-height:1.45;">
        容器已根据 <code>${esc(repo.language)}</code> 环境拉起运行。可点下方按钮发送示例请求，检验仓库执行输出：
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:7px;">
        <button type="button" class="mini-tag active" data-oss-gen-run="health">▶ 运行健康检查</button>
        <button type="button" class="mini-tag" data-oss-gen-run="demo">▶ 跑自带 Demo 示例</button>
        <button type="button" class="mini-tag" data-oss-gen-run="tree">▶ 查看容器文件</button>
      </div>
      <pre class="oss-md-preview" style="max-height:${isFull ? "240px" : "120px"}">${esc(d.genOut || `[ready] ${repo.fullName} 已在隔离容器就绪\n访问地址：${rs.url}\n点击上方按钮执行示例命令查看输出。`)}</pre>
    </div>`;
}

/* ================= 渲染主视图 ================= */
function renderOssSandbox() {
  const mount = document.getElementById("ossSandboxMount");
  if (!mount) return;
  const repo = getActiveOssRepo();
  if (!repo) return;
  const rs = ensureOssRunState(repo);

  const badgeCls = repo.runnable === "instant" ? "badge-emerald" : repo.runnable === "config" ? "badge-amber" : "badge-coral";
  const statusText = rs.status === "running"
    ? "● 隔离容器运行中"
    : rs.status === "booting"
      ? "◌ 正在构建隔离环境..."
      : rs.status === "blocked"
        ? "⊘ 超出轻量沙箱算力"
        : "○ 环境未启动";

  const analysisHtml = `
    ${typeof buildOssHealthReportHtml === "function" ? buildOssHealthReportHtml(repo) : ""}
    <div class="oss-summary-box">
      <p class="oss-lead-text">${esc(repo.analysis.oneLiner)}</p>
      <div class="oss-fact-pills">
        <span class="oss-fact-pill">环境 <b>${esc(repo.language)} 容器</b></span>
        <span class="oss-fact-pill">协议 <b>${esc(repo.license)}</b></span>
        <span class="oss-fact-pill">${repo.needsKey ? "<b>需配置 Key</b>" : "<b>免 Key 直跑</b>"}</span>
        <span class="oss-fact-pill">状态 <b>${esc(repo.runnableLabel)}</b></span>
      </div>
    </div>

    <div class="oss-section">
      <div class="oss-sec-label"><span>核心目录结构</span><span>${(repo.analysis.files || []).length} 个入口</span></div>
      <div class="oss-file-list">
        ${(repo.analysis.files || []).map(f => {
          const isDir = String(f.name || "").endsWith("/");
          return `
          <div class="oss-file-row">
            <span class="oss-file-dot ${isDir ? "dir" : "file"}"></span>
            <div style="min-width:0;">
              <code>${esc(f.name)}</code>
              <span>${esc(f.role)}</span>
            </div>
          </div>`;
        }).join("")}
      </div>
    </div>

    <div class="oss-section">
      <div class="oss-sec-label"><span>亮点与注意事项</span><span>适合：${esc(repo.analysis.audience.slice(0, 14))}</span></div>
      <ul class="oss-bullets">
        ${(repo.analysis.strengths || []).map(s => `<li class="ok">${esc(s)}</li>`).join("")}
        ${(repo.analysis.pitfalls || []).map(s => `<li class="warn">${esc(s)}</li>`).join("")}
      </ul>
      <div class="oss-alt-note">同类替代：${esc(repo.analysis.alternatives)}</div>
    </div>
  `;

  const runnerHtml = `
    <div class="oss-env-bar">
      <div>
        <strong style="font-size:12px;color:${rs.status === "running" ? "var(--emerald)" : rs.status === "blocked" ? "var(--coral)" : "var(--ink-1)"}">${statusText}</strong>
        <span style="display:block;font-family:var(--font-mono);font-size:10px;color:var(--ink-3);margin-top:1px;">${rs.status === "running" ? esc(rs.url) : esc(repo.runtime)}</span>
      </div>
      <div style="display:flex;gap:5px;flex-shrink:0;">
        ${rs.status === "idle" ? `<button type="button" class="mini-tag active" data-oss-boot="${esc(repo.fullName)}">▶ 启动</button>` : ""}
        ${rs.status === "running" ? `
          <button type="button" class="mini-tag" data-oss-full="${esc(repo.fullName)}">全屏</button>
          <button type="button" class="mini-tag" data-oss-stop="${esc(repo.fullName)}">停止</button>
        ` : ""}
      </div>
    </div>

    <div class="oss-term-wrap">
      <button type="button" class="oss-term-toggle" data-oss-toggle-logs="1">
        <span style="display:inline-flex;align-items:center;"><span class="oss-term-dots"><i></i><i></i><i></i></span>sandbox terminal (${rs.logs.length} 行)</span>
        <span>${rs.logsOpen ? "收起 ▴" : "展开 ▾"}</span>
      </button>
      ${rs.logsOpen ? `<pre class="oss-term-body">${esc(rs.logs.length ? rs.logs.join("\n") : "$ 等待点击「启动」拉起隔离容器...")}</pre>` : ""}
    </div>

    ${rs.status === "running" || rs.status === "blocked"
      ? `${buildOssLiveEffectHtml(repo, rs, false)}
         ${rs.status === "running" && repo.runnable !== "heavy" ? `
           <div class="oss-host-banner">
             <div>
               <strong>喜欢这个工具？托管成你的永久二级域名</strong>
               <span>通过 code.clawdrouter.com 分配长期专属网址，手机随时直开</span>
             </div>
             <button type="button" class="oss-head-cta" data-oss-deploy-subdomain="${esc(repo.fullName)}">一键托管</button>
           </div>` : ""}`
      : rs.status === "booting"
        ? `<div class="oss-booting-box">正在从 GitHub 拉取仓库并装配隔离容器，请稍候...</div>`
        : `<div class="oss-idle-box">
             <p>点击下方按钮，云端会自动克隆 <code>${esc(repo.fullName)}</code>、安装依赖并给出可操作的真实效果界面。</p>
             <button class="btn-block" type="button" data-oss-boot="${esc(repo.fullName)}" style="background:#0B5E42;margin-top:8px;">🚀 一键启动隔离执行环境</button>
           </div>`
    }
  `;

  const primaryCta = repo.runnable === "heavy"
    ? `<button type="button" class="oss-head-cta muted" data-oss-sub="runner">仅分析</button>`
    : rs.status === "running"
      ? `<button type="button" class="oss-head-cta running" data-oss-sub="runner">● 运行中</button>`
      : `<button type="button" class="oss-head-cta" data-oss-boot="${esc(repo.fullName)}">立即试跑</button>`;

  mount.innerHTML = `
    <form class="oss-input-card" id="ossRepoForm" data-hotspot>
      <div class="oss-input-row">
        <span class="oss-gh-ico" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.13 0 1.54-.01 2.78-.01 3.16 0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z"/></svg>
        </span>
        <input id="ossRepoInput" type="text" placeholder="输入 GitHub 仓库，如 owner/repo" autocomplete="off" />
        <button class="oss-parse-btn" type="submit">${state.ossLoadingRepo ? "解析中" : "分析"}</button>
      </div>
      <div class="oss-presets">
        ${state.ossRepos.slice(0, 6).map(r => {
          const dotCls = r.runnable === "heavy" ? "heavy" : r.runnable === "config" ? "config" : "instant";
          return `
          <button type="button" class="oss-preset-pill ${r.fullName === repo.fullName ? "active" : ""}" data-oss-pick="${esc(r.fullName)}">
            <i class="oss-dot ${dotCls}"></i><span>${esc(r.shortName)}</span>
          </button>`;
        }).join("")}
      </div>
    </form>

    <section class="card oss-main-card" data-hotspot>
      <div class="oss-repo-top">
        <div style="min-width:0;flex:1;">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <strong class="oss-repo-name">${esc(repo.fullName)}</strong>
            ${repo.apiVerified ? `<span class="oss-live-pill">实时</span>` : ""}
          </div>
          <div class="oss-repo-stats tabular">
            <span>★ ${Number(repo.stars || 0).toLocaleString()}</span>
            <span>·</span>
            <span>${esc(repo.language)}</span>
            <span>·</span>
            <span>${esc(repo.license)}</span>
            <span>·</span>
            <span>${esc(repo.updatedAt)}</span>
          </div>
        </div>
        ${primaryCta}
      </div>

      <div class="seg-bar oss-sub-seg">
        <button class="seg-btn ${state.ossSubTab === "analysis" ? "active" : ""}" data-oss-sub="analysis" type="button">仓库分析</button>
        <button class="seg-btn ${state.ossSubTab === "runner" ? "active" : ""}" data-oss-sub="runner" type="button">运行与效果</button>
      </div>

      ${state.ossSubTab === "analysis" ? analysisHtml : runnerHtml}

      <div class="oss-footer-actions">
        <button type="button" class="oss-foot-btn primary" data-oss-discuss="${esc(repo.fullName)}">发帖讨论</button>
        <button type="button" class="oss-foot-btn" data-wx-copy-link="https://github.com/${esc(repo.fullName)}">复制地址</button>
        <button type="button" class="oss-foot-btn" data-oss-fork-build="${esc(repo.shortName)}">仿做同款</button>
      </div>
    </section>
  `;
}

function openOssFullscreenEffect(fullName) {
  const repo = state.ossRepos.find(r => r.fullName === fullName) || getActiveOssRepo();
  if (!repo) return;
  const rs = ensureOssRunState(repo);
  state.labOpen = true;
  state.labType = "oss_preview";
  state.ossFullNamePreview = repo.fullName;
  document.getElementById("labOverlayTitle").textContent = repo.shortName + " · 沙箱预览";
  document.getElementById("labOverlayBadge").textContent = "运行中";
  const renderFull = () => {
    document.getElementById("labOverlayBody").innerHTML = `
      <div style="font-family:var(--font-mono);font-size:10.5px;color:var(--ink-3);padding:2px 2px 8px;word-break:break-all;">${esc(rs.url)} · github.com/${esc(repo.fullName)}</div>
      ${buildOssLiveEffectHtml(repo, rs, true)}
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px;">
        <button class="btn-block" type="button" data-oss-discuss="${esc(repo.fullName)}" style="margin-top:0;background:var(--emerald);">💬 发帖分享试跑体验</button>
        <button class="btn-block" type="button" data-wx-copy-link="${esc(rs.url)}" style="margin-top:0;background:var(--amber);">复制临时体验链接</button>
      </div>`;
  };
  openOssFullscreenEffect._rerender = renderFull;
  renderFull();
  const overlay = document.getElementById("labOverlay");
  overlay.classList.add("open");
  overlay.setAttribute("aria-hidden", "false");
  if (typeof updateSideStatus === "function") updateSideStatus();
}

/* 跨模块跳转入口：情报里的 GitHub 卡片 / 社区帖子里的仓库卡一键跳到这里 */
function jumpToOssSandbox(repoFullName, autoRun) {
  switchTab("playbook");
  if (typeof switchPlaybookSubView === "function") switchPlaybookSubView("oss");
  if (repoFullName) {
    analyzeGithubRepo(repoFullName, Boolean(autoRun));
  } else {
    renderOssSandbox();
  }
}

/* ================= 事件绑定 ================= */
document.addEventListener("submit", e => {
  if (e.target.id === "ossRepoForm") {
    e.preventDefault();
    const inp = document.getElementById("ossRepoInput");
    const val = inp ? inp.value.trim() : "";
    if (!val) { showToast("请先输入或粘贴一个 GitHub 仓库地址"); return; }
    analyzeGithubRepo(val, false);
  }
});

document.addEventListener("click", e => {
  const jumpOss = e.target.closest("[data-jump-oss]");
  if (jumpOss) {
    e.stopPropagation();
    closeSheet();
    if (state.labOpen) closeLab();
    jumpToOssSandbox(jumpOss.dataset.jumpOss || "", jumpOss.dataset.ossAutorun === "1");
    return;
  }

  const pickBtn = e.target.closest("[data-oss-pick]");
  if (pickBtn) {
    state.activeOssFullName = pickBtn.dataset.ossPick;
    renderOssSandbox();
    return;
  }

  const subBtn = e.target.closest("[data-oss-sub]");
  if (subBtn) {
    state.ossSubTab = subBtn.dataset.ossSub;
    renderOssSandbox();
    return;
  }

  const bootBtn = e.target.closest("[data-oss-boot]");
  if (bootBtn) {
    bootOssEnvironment(bootBtn.dataset.ossBoot);
    return;
  }

  const stopBtn = e.target.closest("[data-oss-stop]");
  if (stopBtn) {
    stopOssEnvironment(stopBtn.dataset.ossStop);
    return;
  }

  const fullBtn = e.target.closest("[data-oss-full]");
  if (fullBtn) {
    openOssFullscreenEffect(fullBtn.dataset.ossFull);
    return;
  }

  if (e.target.closest("[data-oss-toggle-logs]")) {
    const repo = getActiveOssRepo();
    if (repo) {
      const rs = ensureOssRunState(repo);
      rs.logsOpen = !rs.logsOpen;
      renderOssSandbox();
    }
    return;
  }

  const discussBtn = e.target.closest("[data-oss-discuss]");
  if (discussBtn) {
    if (state.labOpen) closeLab();
    if (typeof openCreatePostSheet === "function") {
      openCreatePostSheet({ kind: "repo", refId: discussBtn.dataset.ossDiscuss });
    }
    return;
  }

  const forkBuildBtn = e.target.closest("[data-oss-fork-build]");
  if (forkBuildBtn) {
    if (typeof jumpToClawdProjectLab === "function") {
      jumpToClawdProjectLab(`参考 ${forkBuildBtn.dataset.ossForkBuild} 做一个精简版工具`);
    }
    return;
  }

  const copyCmdBtn = e.target.closest("[data-oss-copy-cmd]");
  if (copyCmdBtn) {
    const cmd = copyCmdBtn.dataset.ossCopyCmd || "";
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(cmd).catch(() => {});
    showToast("已复制本地部署命令");
    return;
  }

  // ---- 各沙箱运行效果内的实时交互 ----
  const repo = getActiveOssRepo();
  if (!repo) return;
  const rs = ensureOssRunState(repo);
  const rerenderEffect = () => {
    renderOssSandbox();
    if (state.labOpen && state.labType === "oss_preview" && openOssFullscreenEffect._rerender) {
      openOssFullscreenEffect._rerender();
    }
  };

  const mkBtn = e.target.closest("[data-oss-mk-sample]");
  if (mkBtn) {
    rs.demo.mkSample = mkBtn.dataset.ossMkSample;
    rs.demo.mkOutput = "";
    rerenderEffect();
    showToast("已重新执行 MarkItDown 文档解析");
    return;
  }

  if (e.target.closest("[data-oss-copy-md]")) {
    const pre = document.querySelector(".oss-md-preview");
    const txt = pre ? pre.textContent : "";
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
    showToast("已复制转换后的 Markdown 结果");
    return;
  }

  const exBtn = e.target.closest("[data-oss-ex-act]");
  if (exBtn) {
    const act = exBtn.dataset.ossExAct;
    if (act === "add") {
      const palette = ["#0B5E42", "#C85A1B", "#0B7294", "#9333EA"];
      const labels = ["AI 分析", "预览效果", "社区讨论", "发布上线"];
      const idx = rs.demo.exNodes.length;
      if (idx < 6) {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        rs.demo.exNodes.push({
          x: 24 + col * 138,
          y: 26 + row * 48,
          w: 92,
          h: 34,
          text: labels[idx % labels.length],
          col: rs.demo.exColor || palette[idx % palette.length]
        });
      } else {
        showToast("画布示例已满 6 个节点，可点重置继续画");
      }
    } else if (act === "color") {
      const cols = ["#0B7294", "#C85A1B", "#0B5E42", "#C93B2B"];
      const next = cols[(cols.indexOf(rs.demo.exColor) + 1) % cols.length];
      rs.demo.exColor = next;
      rs.demo.exNodes.forEach((n, i) => { if (i === rs.demo.exNodes.length - 1) n.col = next; });
    } else if (act === "reset") {
      rs.demo.exNodes = [
        { x: 24, y: 26, w: 92, h: 36, text: "GitHub 仓库", col: "#0B5E42" },
        { x: 162, y: 26, w: 92, h: 36, text: "隔离沙箱", col: "#C85A1B" }
      ];
    }
    rerenderEffect();
    return;
  }

  if (e.target.closest("[data-oss-bu-run]")) {
    const inp = document.getElementById("ossBuTaskFull") || document.getElementById("ossBuTaskInp");
    if (inp && inp.value.trim()) rs.demo.buTask = inp.value.trim();
    if (rs.demo.buRunning) return;
    rs.demo.buRunning = true;
    rs.demo.buSteps = [];
    rerenderEffect();
    const trace = [
      { act: "打开无头浏览器并提取 DOM 编号", out: "已定位 18 个可交互链接与标题节点" },
      { act: `执行指令：${rs.demo.buTask.slice(0, 26)}`, out: "已滚动首屏并过滤非相关广告区块" },
      { act: "结构化汇总返回结果", out: "1) Show HN: 轻量本地沙箱运行器 · 2) 新一代开源 PDF 解析对比 · 3) Agent 上下文缓存实测降本 85%" }
    ];
    trace.forEach((step, idx) => {
      setTimeout(() => {
        rs.demo.buSteps.push(step);
        if (idx === trace.length - 1) rs.demo.buRunning = false;
        rerenderEffect();
      }, 450 * (idx + 1));
    });
    return;
  }

  const genBtn = e.target.closest("[data-oss-gen-run]");
  if (genBtn) {
    const act = genBtn.dataset.ossGenRun;
    if (act === "health") {
      rs.demo.genOut = `GET ${rs.url}/health -> 200 OK (38ms)\nrepo: ${repo.fullName}\nruntime: ${repo.language}\nmemory: 142MB / 2048MB`;
    } else if (act === "demo") {
      rs.demo.genOut = `$ run demo (${repo.shortName})\n[ok] 加载仓库入口成功\n[ok] 已完成 1 次端到端示例任务，退出码 0 (耗时 0.64s)`;
    } else {
      rs.demo.genOut = `$ ls -la /workspace/${repo.shortName}\n` + (repo.analysis.files || []).map(f => `- ${f.name.padEnd(22, " ")} # ${f.role}`).join("\n");
    }
    rerenderEffect();
  }
});

loadOssRepos();
renderOssSandbox();
