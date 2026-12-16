# ESON Web 前端重构开发规范（Dark Aurora）

**状态：** 待用户确认
**起草日期：** 2026-12-04
**视觉基线：** `E:\Projects\Croli\_variant_download\designs` 下的 6 份高保真稿
**规则优先级：** 本规范从属于 [AGENTS.md](../../AGENTS.md)；与 AGENTS.md 冲突时以 AGENTS.md 为准。本规范取代 [DESIGN-BRIEF.md](../DESIGN-BRIEF.md) 第 6 节的视觉方向，其余内容事实边界继续有效。

## 1. 目标与范围

### 1.1 目标

用提供的 6 份设计稿重建 Public 站点的视觉与交互，统一为深色极光（Dark Aurora）体系；保留现有内容事实、双语、SEO、可访问性与 Admin 功能边界。

### 1.2 本次范围（In Scope）

- `frontend/app/pages/` 下所有 Public 页面。
- `frontend/app/components/` 下所有 Public 组件。
- Public 布局、全局样式、设计 tokens、动效插件。
- Public 页面对应的 composable / 纯函数工具（仅在与旧 UI 绑定时重写）。
- Public 页面的 i18n 文案、SEO/结构化数据、sitemap/robots 相关适配。
- 相关单元测试与手测。

### 1.3 明确不在本次范围（Out of Scope）

- `backend/` 全部代码、API 契约、数据库与 Prisma。
- Admin 路由、Admin 组件、Admin composable/service、认证与权限。
- Docker、部署、Caddy、CI 与环境变量。
- 新的业务内容撰写；内容仍以 Knowledge Base 快照为准。

### 1.4 “删除全部前端代码”的准确边界

为避免误删生产功能，本次删除范围限定为 **Public 站点的页面、组件、样式与仅服务旧 UI 的前端代码**。以下资产必须保留：

| 保留对象 | 原因 |
|---|---|
| `app/pages/admin/**`（8 个路由文件） | Admin 后台入口（内容源只读 + 媒体 / 消息运维），设计稿未覆盖 |
| `app/components/admin/**`（18 个组件） | Admin 功能实现 |
| `app/composables/useAdmin*.ts` | Admin 数据加载与交互逻辑 |
| `app/services/**` | Admin API 访问与 envelope 解包 |
| `app/stores/auth.ts`、`app/middleware/**` | JWT 内存态、路由守卫与 CSR 边界 |
| `app/layouts/admin.vue` | Admin 布局 |
| `app/data/content.generated.ts` / `.json` | Public 内容唯一事实源 |
| `app/types/**` | 内容与视图模型类型 |
| `i18n/locales/**` | 双语基础设施，按新设计增量修改 |
| `server/**` | sitemap / robots / content-version 等 Nitro 路由 |
| `tests/unit/**` | 现有测试资产，按新实现更新而非清空 |
| `nuxt.config.ts` | 保留渲染边界与 i18n 配置，仅按需修改 |
| `package.json` / `pnpm-lock.yaml` | 不因 UI 重构新增重型依赖 |

**执行前必须获得用户对以上边界的确认；未经确认不得删除 Admin 或基础设施代码。**

> 计数以旧 CMS 下线后的现状为准：旧 Admin 内容编辑页
> （`pages/admin/work|lab|writing|experience/**`，12 个文件）与其组件、composable、
> service、form util 已删除，详见 docs/ARCHITECTURE.md §18。

## 2. 设计基线

### 2.1 设计稿与页面映射

| 设计稿 | 内容 | 对应路由 |
|---|---|---|
| `1-8fdf9f11-...html` | 首页桌面版：极光背景、浮动技术词、终端统计卡、经历卡片、项目轮播 | `/` |
| `2-409fab88-...html` | 首页移动版：全屏菜单、紧凑首屏、终端卡、滑动项目卡 | `/`（响应式） |
| `3-a573ab96-...html` | 关于页：叙事标题、轨迹时间线、交付哲学、结尾 CTA | `/about` |
| `4-c2dff402-...html` | 实验室：实验卡片、编号、贴纸状态、脑洞 CTA | `/lab` |
| `5-79c6b469-...html` | 设计系统：侧栏文档布局、按钮示例、尺寸与状态表 | `/design-system` |
| `6-4c5e1e34-...html` | 作品索引：项目表格、悬停预览、加载更多 | `/work` |

### 2.2 设计 tokens

```text
背景            #0B0D12
表面            #10131A
浮层表面        #1A1D24
主文字          #E8ECF1
次级文字        #A3ADBB
三级文字        #6E7784（仅装饰/非关键元数据；正文级小字改用 #7C8796）
极光青          #5EEAD4
极光蓝          #60A5FA
极光紫          #A78BFA
边框            rgba(148, 163, 184, 0.14)
终端状态点      #FF5F57 / #FEB62C / #28C840（仅装饰，不承担语义）
```

- 字体：`Inter`（拉丁正文/标题）、`Noto Sans SC`（中文）、`IBM Plex Mono`（标签、编号、终端）。
- 圆角：2 / 3 / 8 / 10 / 12 / 16 / 20 / 24 / 9999px。
- 内容宽度：桌面 `72rem`（1152px），About `64rem`（1024px），Design System 全宽 + 固定侧栏。
- 断点：`md = 768px`，`lg = 1024px`；移动端边距 `20px`，桌面 `32–40px`。
- 标题：桌面 H1 60–96px（`clamp`），移动 H1 34px；区块标题 24–30px；正文 16px；元数据 10–14px。
- 动效曲线：`cubic-bezier(0.22, 1, 0.36, 1)`；reveal 0.8–1.2s；hover 150–300ms；轮播 600ms。

### 2.3 设计语言规则

1. 极光渐变只用于强调文字、进度指示、当前状态和装饰光晕，不用于正文大段文字。
2. 结构靠 1px `hairline` 分隔线与留白建立，不使用重阴影堆叠。
3. 等宽字体只用于编号、状态、技术标签、终端内容，不用于正文与主标题。
4. 终端卡、贴纸、悬停预览属于品牌表达，不得承载唯一关键信息。
5. 页面背景统一深色；不引入第二套浅色主题（后续如需浅色主题另立任务）。
6. 设计稿中的占位文案、虚构项目、虚构统计不得作为生产事实；内容映射见第 7 节。

## 3. 信息架构与页面清单

### 3.1 有设计稿的页面（直接重做）

| 路由 | 页面 | 设计来源 |
|---|---|---|
| `/` | 首页 | 设计 1（桌面）+ 设计 2（移动） |
| `/work` | 作品索引 | 设计 6 |
| `/about` | 关于 | 设计 3 |
| `/lab` | 实验室 | 设计 4 |
| `/design-system` | 设计系统 | 设计 5（仅 Button 章节有内容） |

主导航遵循设计稿：`作品 / 设计系统 / 关于 / 实验室` + `联系 ESON` CTA。
`/experience` 由 About 页链接进入，`/writing` 暂不进入主导航，保留页脚与 sitemap 入口。

### 3.2 缺少设计稿的页面（需要按新视觉延展）

| 路由 | 页面 | 现有内容能力 | 建议 |
|---|---|---|---|
| `/work/[slug]` | 作品详情 | 8 个 case study 章节 + 封面 + gallery + 外链 | 用深色长文版式延展：章节编号、hairline、终端式状态块 |
| `/lab/[slug]` | 实验详情 | 状态、年份、技术栈、正文 | 复用 Lab 卡片语言，增加详情头图与正文区 |
| `/writing` | 文章列表 | 5 篇（正文待撰写） | 深色档案列表；正文未完成前不做首页主推 |
| `/writing/[slug]` | 文章详情 | 段落/标题/列表/引用/代码块 | 深色 prose 版式 + 代码高亮容器 |
| `/experience` | 职业经历 | 6 条经历 | 直接复用 About 时间线组件，补页头 |
| `/contact` | 联系 | 表单、两种联系语境、状态反馈 | 深色表单/对话框设计；需新增视觉稿 |
| 404 / 错误页 | 错误页 | 现有 `app/error.vue`（Nuxt 错误页） | 重做现有错误页，沿用极光 + 终端文案 |

### 3.3 设计系统缺失章节

设计 5 侧栏列出但未提供内容，需按同一体系补齐：

- 设计原则
- 色彩系统
- 栅格与间距
- 输入框 Input
- 卡片 Card
- 对话框 Modal
- 提示 Tooltip
- 通知 Toast

### 3.4 Admin 页面（设计稿完全未覆盖）

以下路由保持现有实现，不在本次改版范围；仅当用户另有要求时才做视觉对齐：

`/admin/login`、`/admin`、`/admin/content-source`、`/admin/categories`（占位页）、
`/admin/tags`（占位页）、`/admin/media`、`/admin/messages`、`/admin/settings`（只读）。

> 旧 `/admin/work`、`/admin/lab`、`/admin/writing`、`/admin/experience`
> （含 `new` / `[id]/edit`）已随旧 CMS 管线下线删除，不再存在。

## 4. 技术架构

### 4.1 目录结构（Public）

```text
frontend/app/
├─ assets/css/
│  ├─ main.css          # 入口：tailwind + tokens + base + components
│  ├─ tokens.css        # @theme 设计 tokens（唯一色值来源）
│  ├─ base.css          # reset、字体、选中态、滚动条
│  ├─ components.css    # 复用的 site-* 组件类
│  └─ motion.css        # reveal / aurora / reduced-motion
├─ components/
│  ├─ site/             # 站点级：SiteHeader、SiteFooter、MobileMenu、AuroraBackdrop、TechTicker
│  ├─ ui/               # 原子：UiButton、UiBadge、UiContainer、UiSectionLabel、UiReveal
│  ├─ work/             # WorkRow、WorkCarousel、WorkStats
│  ├─ lab/              # LabCard、LabSticker
│  ├─ about/            # StoryTimeline、PhilosophyCard
│  └─ common/           # EmptyState、ErrorState、LoadingState、LanguageSwitcher
├─ layouts/
│  ├─ default.vue       # 深色 Public 外壳
│  └─ admin.vue         # 保持不变
├─ pages/               # 公共页面按第 3 节清单重建；admin/** 不动
└─ plugins/motion.client.ts  # reveal / count-up / ticker，尊重 reduced motion
```

### 4.2 数据流

- 页面 → composable → `content.generated.ts` 快照；Public 不从数据库内容 API 取第二事实源。
- Admin 继续走 `service → /api/v1/admin/*`，`service` 负责 envelope 与错误。
- 组件不直接 `fetch`，不直接读环境变量。
- 纯展示组件通过 props 接收数据；页面只组织布局与 SEO。

### 4.3 渲染与安全边界

- Public 保持 SSR；`/admin/**` 保持 `ssr: false`。
- Access Token 只存内存；Refresh Token 只走 HttpOnly Cookie；JWT 不进入 SSR payload、URL、日志、localStorage/sessionStorage。
- 动效只在 `motion.client.ts` 中注册，SSR 输出稳定 HTML；随机位置、鼠标视差等必须在客户端挂载后生成，避免 hydration mismatch。

### 4.4 i18n

- 保持 `@nuxtjs/i18n`、`no_prefix`、默认 `zh-CN`、缺失回退 `zh-CN`。
- 新 UI 的所有可见文案必须同时提供 `zh-CN` 与 `en-US`，结构与语义一致。
- 业务内容取快照对应 locale；不把中文文案硬编码进组件。
- 语言切换器在设计稿中未出现，但必须保留并无障碍可用（桌面导航 + 移动菜单）。

### 4.5 SEO 与结构化数据

- 每个页面保留 `useSeoMeta` / `useHead`：title、description、canonical、OG、Twitter。
- 首页保留 Website + Person JSON-LD；列表页保留 CollectionPage；详情页保留对应 schema。
- 所有 `application/ld+json` 必须经 `serializeJsonLd()`（`app/utils/structured-data.ts`）序列化，
  不得对 `innerHTML` 直接使用 `JSON.stringify`。
- 详情页封面与 OG 图统一走 `useCoverMeta()`（`app/composables/useCoverMeta.ts`）：
  有封面时覆盖站点默认 `og:image` / `twitter:image` 及其 alt，无封面时回退默认图。
- sitemap / robots 继续由 Nitro 路由生成，新路由必须纳入 sitemap。
- 主题色改为 `#0B0D12`；字体加载加入 `Inter` 并保留 `preconnect`。

## 5. 组件规范

1. 文件名 PascalCase，一个文件一个组件；目录按领域划分。
2. Props / emits 必须显式类型；禁止 `any`；可选 props 提供默认值。
3. 组件内不访问 API、不读 `process.env`、不做路由级数据加载。
4. 可复用视觉模式优先封装：`UiButton`、`UiBadge`、`UiSectionLabel`、`UiReveal`、`TechTicker`。
5. 交互组件必须提供键盘行为与 ARIA：
   - 轮播：前后按钮可聚焦、方向键切换、`aria-live` 播报当前项。
   - 移动菜单：焦点陷阱、Esc 关闭、关闭后焦点回到触发按钮。
   - 悬停预览：仅在 `hover: hover` 设备启用；触屏用户无需悬停即可获取全部信息。
6. 不复制设计稿中的内联样式；动态值（如 stagger 延迟）通过 CSS 变量传递。

## 6. 样式规范

1. 使用 Tailwind CSS 4；设计 tokens 写在 `@theme` 中，组件只引用 token 或工具类。
2. 禁止在组件中硬编码十六进制色值（SVG / canvas 动态绘制除外，且需注释来源）。
3. 布局与间距优先 Tailwind utilities；重复出现的组合（aurora 文字、hairline、终端卡、项目行、贴纸）放入 `@layer components`。
4. 类名采用 `site-*` / `ui-*` / 领域前缀，避免通用单词类名冲突。
5. 字体栈固定为 `Inter, 'Noto Sans SC', sans-serif` 与 `'IBM Plex Mono', monospace`；不引入第三套字体。
6. 边框统一 `1px solid var(--color-line)`；圆角使用 tokens，不出现任意值散落。
7. 深色背景下正文对比度 ≥ 4.5:1；三级文字 `#6E7784` 只用于装饰性元数据，正文级小字使用 `#7C8796`。
8. 不使用玻璃拟态大面积模糊；`backdrop-filter` 只用于导航栏，且提供不支持的降级背景色。

## 7. 内容映射规则

**唯一事实源：** `frontend/app/data/content.generated.ts`（内容快照）。
同目录的 `content.generated.json` 只是生成元数据（`contentVersion` / `schemaVersion` / 计数），
不含业务内容。两者都是生成文件，禁止手改。

| 设计稿位置 | 数据来源 | 规则 |
|---|---|---|
| 首页标题 / 副标题 | `home.hero.headline` / `home.hero.lead` | 逐行渲染；不采用设计稿中的占位句 |
| 终端统计卡 | `experiences` / `projects` / `labs` | 只展示可核实数量或定性信息；不虚构 6y+ / 15mo / 100% 等指标 |
| 当前技术栈 | `technology` / 项目 `technologies` | 只列真实使用过的技术 |
| 经历卡片 | `experiences` | 时间、职位、组织、摘要均取快照 |
| 精选项目 / 轮播 | `projects`（当前 4 个） | 状态取 `projectStatus`；不伪造 Live 标记 |
| About 时间线 | `experiences` + `about` | 叙事文案取 `about`；不写设计稿中的虚构故事 |
| Lab 卡片 | `labs`（当前 1 个） | 数量不足时布局自适应，不补虚构实验 |
| 设计系统 | 真实 tokens 与组件 | 示例代码必须能对应仓库实现 |
| 联系 CTA | `contact` | 不承诺档期、报价或未确认的服务范围 |

补充规则：

- 设计稿中的项目名（E-Commerce Flow Automation 等）与实验名（脑电波记事本等）是占位内容，不得进入生产。
- Writing 正文未完成前不进入首页主推与主导航。
- 所有状态必须同时有文字与图形，不能只靠颜色。
- 新增统计口径必须能由快照推导；推导逻辑写成纯函数并配单测。
- 封面地址由快照给出（写死的生产绝对 URL），必须经 `resolveMediaUrl(url, apiBase)`
  按当前 API origin 解析；`gallery` 当前恒为空，布局需按「可能没有图片」设计。
- 媒体库（`/admin/media`）不进入 Public 内容：新上传的媒体不会出现在任何 Public 页面
  （见 docs/CONTENT-PIPELINE.md 的「媒体与 Public 内容」）。

## 8. 动效规范

| 动效 | 实现 | 约束 |
|---|---|---|
| 极光光晕 | CSS keyframes，12–20s 循环 | `prefers-reduced-motion` 下静止；仅 transform/opacity |
| 极光文字 | `background-clip: text` + 6–8s 渐变位移 | 不改变布局；降级为纯色 |
| 滚动 reveal | IntersectionObserver + CSS class | 初始内容可见；JS 可用时才添加 pending 态；只触发一次 |
| 数字滚动 | rAF + cubic ease-out，600–1500ms | 仅在进入视口时执行一次；reduced motion 直接显示终值 |
| 浮动技术词 | 客户端 rAF / 鼠标视差 | `aria-hidden`、`pointer-events: none`；移动端与 reduced motion 关闭 |
| 项目轮播 | 桌面 translate，移动 scroll-snap | 不自动播放；键盘可操作；`aria-live` |
| 作品悬停预览 | `position: fixed` 跟随指针 | 仅 hover 设备；触屏不启用；不承载唯一信息 |

通用要求：

- 不接管滚动，不引入 GSAP / Lenis 等新依赖。
- 动画只使用 `transform` 与 `opacity`；避免布局抖动与长任务。
- 所有持续动画在 reduced motion 下停止。
- 首屏动画不得阻塞 LCP；字体使用 `display=swap`。

## 9. 响应式规范

- 移动优先；断点 `md 768`、`lg 1024`。
- 390px / 768px / 1024px / 1440px 为必测宽度。
- 768px 以下：单列、全屏菜单、轮播改为横向 scroll-snap、按钮高度 ≥ 48px。
- 768px 以上：设计 1 的双栏首屏、桌面导航、项目轮播按钮。
- 不出现横向滚动；长标题使用 `text-wrap: balance` 与 `clamp`。
- 触控目标 ≥ 44×44px；移动菜单项 ≥ 48px。

## 10. 可访问性

- 语义结构：`header/nav/main/footer`、唯一 `h1`、标题层级连续。
- 跳转链接、焦点可见（2px 极光色 outline，offset 3px）、`aria-current="page"`。
- 移动菜单焦点陷阱与 Esc 关闭；轮播键盘操作与状态播报。
- 状态点必须配文字；表单 label、错误提示、`aria-live`。
- 对比度：正文 ≥ 4.5:1；大号文字 ≥ 3:1；不使用纯色区分状态。
- reduced motion 下关闭所有非必要动画，保留完整内容与反馈。
- 语言切换可键盘操作，切换后保持当前页面。

## 11. 质量门禁

实现阶段至少执行：

```bash
pnpm --filter frontend typecheck
pnpm --filter frontend test
pnpm --filter frontend build
git diff --check
```

手测清单：

- [ ] 390 / 768 / 1024 / 1440 四个宽度无横向滚动、无遮挡。
- [ ] 桌面与移动导航、语言切换、跳过导航可用。
- [ ] 轮播键盘可操作，触屏可滑动。
- [ ] reduced motion 下无持续动画。
- [ ] `zh-CN` / `en-US` 所有新文案齐全，回退正常。
- [ ] 首页、Work、About、Lab、Design System、详情页无控制台错误。
- [ ] Admin 登录与内容源页面不受影响（CSR、JWT 不进入 HTML）。
- [ ] sitemap 包含所有 Public 路由；canonical / OG 正确。
- [ ] 无新增重型依赖，锁文件不变。

## 12. 实施顺序

1. **Phase 0**：确认本规范、缺失页面处理方式与内容映射；对当前工作区做一次可回退检查点（需用户授权）。
2. **Phase 1**：建立 tokens、全局样式、字体、动效插件与 `Ui*` 基础组件。
3. **Phase 2**：首页（设计 1 + 2）。
4. **Phase 3**：Work 索引（设计 6）+ Work 详情延展。
5. **Phase 4**：About（设计 3）+ Experience 复用时间线。
6. **Phase 5**：Lab（设计 4）+ Lab 详情延展。
7. **Phase 6**：Contact 深色表单/对话框。
8. **Phase 7**：Writing 列表与详情。
9. **Phase 8**：Design System（设计 5 + 缺失章节）。
10. **Phase 9**：404、SEO、sitemap、测试与收尾。
11. **Phase 10（可选，另行确认）**：Admin 视觉对齐。

## 13. 风险与待确认

| # | 事项 | 影响 | 建议 |
|---|---|---|---|
| 1 | “删除全部前端代码”是否包含 Admin | 误删将失去内容管理入口 | 仅重建 Public；Admin 保留 |
| 2 | 6 个缺失设计的 Public 页面 | 需要延展设计语言 | 按第 3.2 节延展；Contact 建议补视觉稿 |
| 3 | 设计稿占位内容与真实快照冲突 | 可能写入虚构事实 | 一律使用快照内容，统计值由真实数据推导 |
| 4 | `DESIGN-BRIEF.md` 与新高保真稿冲突 | 文档自相矛盾 | 以本规范为新视觉基线，同步更新 DESIGN-BRIEF 第 6 节 |
| 5 | 设计稿使用 Inter，Brief 规定 IBM Plex | 字体加载与品牌一致性 | 按设计稿使用 Inter + Noto Sans SC + IBM Plex Mono |
| 6 | 设计 5 仅提供 Button 章节 | 设计系统页不完整 | 先完成 Button + tokens，其余章节按同体系补齐 |
| 7 | 当前工作区有大量未提交修改 | 重建删除难以回退 | 开始前请用户确认提交或创建备份分支 |
| 8 | Lab 仅 1 条真实内容 | 设计稿为 4 张卡片 | 布局自适应单卡，不补虚构实验 |
| 9 | Writing 正文未完成 | 列表/详情内容单薄 | 保留路由与页脚入口，暂不进主导航 |
| 10 | 深色三级文字对比度不足 | 小字可读性 | 正文级小字改用 `#7C8796` |

## 14. 完成定义（Definition of Done）

- Public 全部路由按新视觉上线，无旧浅色样式残留。
- 第 3.2 节缺失页面均有明确实现或经用户确认暂缓。
- 双语、SEO、sitemap、结构化数据完整。
- 可访问性与 reduced motion 手测通过。
- `typecheck`、`test`、`build` 实际执行并记录结果。
- Admin、后端、数据库与部署配置无未授权改动。
- 最终差异不包含无关文件、环境文件或用户修改覆盖。
