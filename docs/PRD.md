# Eson_web
## Product Requirements Document

**Document Version:** 1.0  
**Product Version:** V1  
**Project:** Eson_web  
**Brand:** ESON  
**Default Language:** 简体中文  
**Secondary Language:** English  
**Status:** Draft for Confirmation

---

# 1. 产品概述

## 1.1 产品名称

**Eson_web**

品牌名称：

**ESON**

---

## 1.2 产品定位

Eson_web 是一个以 **ESON 个人品牌**为核心的专业软件工程师个人网站。

网站不仅用于展示个人经历和项目作品，同时作为一个长期运营的个人数字平台，用于展示：

- 软件工程能力
- Frontend Engineering
- AI / AI Agent
- Backend Engineering
- Digital Product
- E-commerce
- Automation
- Open Source
- Technical Writing
- Product Experiments
- Personal Projects
- Professional Experience

核心定位：

> **A professional software engineer personal brand website.**

中文定位：

> **一个专业的软件工程师个人品牌网站。**

---

# 2. 产品目标

## 2.1 第一目标

访问者进入网站后，应在短时间内理解：

1. ESON 是谁
2. ESON 擅长什么
3. ESON 做过什么
4. ESON 正在研究什么
5. 如何联系 ESON

---

## 2.2 第二目标

建立一个具有明显个人品牌特征的技术型 Portfolio。

网站应该区别于传统：

- 简历网站
- 程序员作品集模板
- 普通博客
- 企业官网

核心体验：

> **Technology + Personal Brand + Portfolio + Interactive Experience**

---

## 2.3 第三目标

建立一个可长期运营的内容平台。

未来可以持续增加：

- 项目
- AI 实验
- 技术文章
- 开源项目
- 产品
- 工作经历
- 技术研究
- 自动化工具

因此 V1 必须具备真正可用的 Admin 能力，用于查看与运维内容，而不是在站内直接编辑内容。

> 内容编辑的唯一事实源是外部 `ESON-Knowledge-Base`；本仓库的 Admin 通过
> `/admin/content-source` 只读查看同一版本的生成快照，不提供内容写入通道。

---

# 3. 目标用户

Eson_web 面向多个用户群体。

## 3.1 潜在客户

关注：

- 能做什么
- 做过什么
- 项目质量
- 产品能力
- 联系方式

---

## 3.2 潜在雇主 / Recruiter

关注：

- 技术能力
- 项目经验
- 工作经历
- 技术栈
- 工程思维

---

## 3.3 开发者 / 技术社区

关注：

- 技术项目
- GitHub
- AI Agent
- Frontend
- Engineering
- Technical Writing
- Lab Experiments

---

## 3.4 Amazon / E-commerce Business Partner

关注：

- 电商经验
- 产品思维
- 自动化
- 数据
- 软件工具
- 商业实践

---

## 3.5 普通访客

关注：

- 个人介绍
- 项目
- 文章
- 联系方式

---

# 4. 品牌定位

## 4.1 Brand

**ESON**

---

## 4.2 Hero 主标题

正式使用（V1.2.0 起，已同步 `frontend/app/data/home.ts` 与单元测试）：

```text
从界面，到产品。
From interfaces to products.
```

定位（Role）：

```text
AI 增强型数字产品开发者
AI-Enhanced Digital Product Developer
```

> 说明：`SOFTWARE ENGINEER & BUILDER` 不再作为 Hero 主标题，但仍作为品牌补充描述保留在
> 页脚 tagline（`i18n app.tagline`）与 `site.webmanifest` 中。

---

## 4.3 品牌关键词

```text
ENGINEERING
AI
PRODUCT
INTERACTION
EXPERIMENT
BUILD
```

---

## 4.4 品牌气质

整体视觉应该体现：

- Professional
- Technical
- Minimal
- Editorial
- Practical

避免：

- 廉价科技感
- 过度霓虹
- 过度赛博朋克
- 大量粒子
- 无意义 3D
- 模板化 Portfolio
- 过度动画

---

# 5. 视觉方向

## 5.1 整体风格

采用：

> **Signal Ledger / Operational Editorial**

Public 站点以 Obsidian 深色画面、Paper 编辑式插页与 Acid / Ember 双信号色构成现代编辑式构图。

基础色：

```text
#07090A
#F2F0E9
#D9FF57
#FF6A3D
```

最终实现值以 `docs/DESIGN.md` 与 `app/assets/css/tokens.css` 为准。

---

## 5.2 动效

动效服务于导航、状态反馈和有限的内容层次，不追求全站持续运动；必须支持
`prefers-reduced-motion`。

推荐使用：

- Scroll Reveal
- Smooth Transition
- Parallax
- Cursor Interaction
- Light Field
- Text Animation
- Image Reveal
- Page Transition
- SVG Orbital Interaction
- Project Carousel
- Hover Interaction

原则：

> 动效必须服务于信息表达和品牌体验。

不能为了动画而动画。

---

# 6. 多语言

## 6.1 支持语言

V1 支持：

```text
中文
English
```

---

## 6.2 默认语言

默认：

> **中文**

---

## 6.3 语言切换

导航栏提供：

```text
中文 / EN
```

语言切换不应导致明显的整站刷新体验。

---

## 6.4 内容要求

核心页面均应支持双语：

- Home
- About
- Work
- Lab
- Writing
- Experience
- Contact

Admin 中展示的内容快照同样是双语记录（`zh-CN` / `en-US`）。

---

# 7. 信息架构

## 7.1 前台

```text
/
├── Home
├── About
├── Work
│   └── /work/:slug
├── Lab
│   └── /lab/:slug
├── Writing
│   └── /writing/:slug
├── Experience
└── Contact
```

---

## 7.2 后台

```text
/admin                （Dashboard）
├── /admin/login
├── /admin/content-source   （唯一权威内容入口，只读）
├── /admin/categories       （占位页）
├── /admin/tags             （占位页）
├── /admin/media
├── /admin/messages
└── /admin/settings         （只读）
```

> 旧 `/admin/work`、`/admin/lab`、`/admin/writing`、`/admin/experience`
> （含 `new` / `[id]/edit`）已下线，路由与页面均已删除。

---

# 8. Global Navigation

桌面端导航保持极简。

```text
ESON

WORK
LAB
WRITING
ABOUT

中文 / EN
```

不建议将所有页面直接放入导航。

例如：

- Experience
- Contact

可以通过首页和 About / Footer 进入。

---

# 9. Home 首页

Home 是整个产品最重要的页面。

首页结构：

```text
HOME
│
├── HERO
├── SELECTED WORK
├── CAPABILITIES
├── LAB
├── WRITING
├── EXPERIENCE
└── CONTACT
```

---

## 9.1 HERO

### 目标

建立第一印象。

用户应该快速知道：

- 品牌：ESON
- 职业：Software Engineer
- 定位：Builder
- 关注领域：Software / AI / Digital Products

---

### 推荐结构

```text
[ SYSTEM ONLINE ]

ESON

从界面，到产品。
From interfaces to products.

AI 增强型数字产品开发者
AI-Enhanced Digital Product Developer

● 可接受合作 / ● AVAILABLE

↓ EXPLORE
```

> 实现说明：方括号标签实际渲染为事实性定位标签（`作品集 / Portfolio`），不伪装系统监控状态；
> 主标题下方的说明文案为定位句（见 `frontend/app/data/home.ts` 的 `hero.lead`）。

具体文案可以在 UI/Content 阶段进一步调整。

---

## 9.2 SELECTED WORK

展示精选项目。

SELECTED WORK 紧跟 HERO，是首页首个正文板块。个人开发理念统一由 About 页面承载，首页不再重复设置独立 INTRO / PRACTICE 板块。

每个项目至少包含：

- Title
- Summary
- Category
- Technology
- Cover
- Link

支持：

> View Work

进入项目详情。

---

# 10. Work

Work 是正式项目作品集合。

URL：

```text
/work
```

---

## 10.1 Work 列表

支持：

- 项目展示
- 分类
- Tag
- Featured
- 排序

---

## 10.2 Work Detail

URL：

```text
/work/:slug
```

项目详情至少包含：

```text
Hero
Overview
Problem
Approach
Architecture
Technology
Design
Implementation
Results
Gallery
GitHub
Demo
Next Work
```

> 状态：`Gallery` 渲染已实现（Work 与 Lab 的详情页均渲染 Gallery；Writing 不含 Gallery），
> 但当前 Knowledge Base 快照的 `gallery` 恒为空，因此页面上不会出现图片。
> Gallery 为静态展示，不含 lightbox / zoom / fullscreen。渲染规则见 docs/DESIGN.md §15.1。
> 封面（Cover）由详情页渲染，并同步输出 `og:image` / `twitter:image`（见 docs/ARCHITECTURE.md §30）。

具体字段在数据库设计阶段确定。

---

# 11. Lab

Lab 是 Eson_web 的特色内容区域。

URL：

```text
/lab
```

---

## 11.1 Lab 定位

Lab 用于展示：

- Prototype
- Experiment
- AI Agent
- Frontend Experiment
- WebGL
- Automation
- Tools
- Product Ideas
- Technical Experiments

---

## 11.2 Work 与 Lab 的区别

```text
WORK
正式项目
成熟作品
完整案例

LAB
实验
Prototype
概念验证
技术探索
```

---

## 11.3 Lab Detail

URL：

```text
/lab/:slug
```

内容可以包括：

- Experiment
- Motivation
- Technology
- Demo
- Source
- Result
- Notes

---

# 12. Writing

URL：

```text
/writing
```

Writing 是技术内容中心。

内容方向：

```text
Engineering
AI
Frontend
Product
E-commerce
Business
Thoughts
```

---

## 12.1 Writing Detail

URL：

```text
/writing/:slug
```

包含：

- Title
- Category
- Tags
- Published Date
- Reading Time
- Content
- Related Writing

---

# 13. Experience

URL：

```text
/experience
```

用于展示：

- 工作经历
- 项目经历
- 专业经验
- 技术成长

可以使用时间线或其他具有品牌感的展示方式。

---

# 14. About

URL：

```text
/about
```

内容：

```text
Introduction
What I Do
Engineering Philosophy
Technology
Interests
Current Focus
Contact
```

---

# 15. Contact

URL：

```text
/contact
```

目标：

让访客能够快速建立联系。

支持：

- Contact Form
- Email
- GitHub
- LinkedIn
- 其他社交 / 联系方式

Contact Form 至少支持：

```text
Name
Email
Subject
Message
```

---

# 16. Admin

Admin 是内容与运维后台：只读查看 Knowledge Base 生成快照，并管理媒体与联系消息。
Admin 不写业务内容。

---

## 16.1 Login

```text
/admin/login
```

功能：

- 登录
- 身份认证
- Session / Token 管理
- Logout

> Logout 只清除 HttpOnly refresh Cookie；无状态 access token 在 TTL 内仍然有效，
> 仓库内没有 token 撤销机制（见 docs/ARCHITECTURE.md §20）。

---

## 16.2 Dashboard

路径：

```text
/admin
```

展示：

```text
已发布内容统计（按 kind，来自 Knowledge Base 快照）
内容分布图
最近更新条目
快捷入口（媒体上传）
```

以及：

- 内容版本（contentVersion）
- 页脚静态状态文案（`SYSTEM NORMAL`，不是实时健康检查）

> 页面同时请求 `GET /api/v1/admin/stats`，但只用于加载 / 失败状态判断，
> 统计数据本身未在页面渲染。

---

## 16.3 Content Source

```text
/admin/content-source
```

唯一权威的 Admin 内容入口：

- 只读列出 Knowledge Base 管理快照的全部记录（`draft / published / archived`、
  `public / internal / restricted`）
- 支持按 kind / locale / status / visibility / 关键字筛选
- 查看单条记录详情
- 对比 Admin 快照与 Public 快照的 contentVersion 是否一致

> 没有创建 / 编辑 / 发布 / 删除内容的入口；内容变更只能在外部
> `ESON-Knowledge-Base` 完成后重新生成快照。

---

# 17. Work Management

**已下线（retired）。**

```text
/admin/work            （index / new / [id]/edit 均已删除）
/api/v1/admin/works    （全部 verb / 路由已删除，请求返回 404）
```

原能力（Create / Read / Update / Delete / Publish / Unpublish / Featured / Sort）
已随旧 CMS 管线移除；Work 内容改由 `/admin/content-source?kind=project` 只读查看。

---

# 18. Lab Management

**已下线（retired）。**

```text
/admin/lab             （index / new / [id]/edit 均已删除）
/api/v1/admin/labs     （全部 verb / 路由已删除，请求返回 404）
```

原能力（Create / Edit / Delete / Publish / Draft / Featured / Sort）已随旧 CMS 管线移除；
Lab 内容改由 `/admin/content-source?kind=lab` 只读查看。

---

# 19. Writing Management

**已下线（retired）。**

```text
/admin/writing           （index / new / [id]/edit 均已删除）
/api/v1/admin/writings   （全部 verb / 路由已删除，请求返回 404）
```

原能力（Create / Edit / Delete / Draft / Publish / Categories / Tags / Featured）
已随旧 CMS 管线移除；Writing 内容改由 `/admin/content-source?kind=writing` 只读查看。

---

# 20. Experience Management

**已下线（retired）。**

```text
/admin/experience           （index / new / [id]/edit 均已删除）
/api/v1/admin/experiences   （全部 verb / 路由已删除，请求返回 404）
```

原能力（Create / Edit / Delete / Sort / Publish / Hide）已随旧 CMS 管线移除；
Experience 内容改由 `/admin/content-source?kind=experience` 只读查看。

---

# 21. Categories / Tags

Public 侧：

```text
GET /api/v1/categories
GET /api/v1/tags
```

由 Knowledge Base 快照派生，返回的 slug 可直接用于 Work / Lab / Writing 的
`category` / `tag` 过滤。

Admin 侧：

```text
GET /api/v1/admin/categories   （只读引用选项）
GET /api/v1/admin/tags         （只读引用选项）
```

这两条 Admin 端点读取旧 PostgreSQL taxonomy 表，**不提供写接口**；
`/admin/categories` 与 `/admin/tags` 页面目前是占位页。
分类与标签不再由 Admin 创建或编辑，而是随 Knowledge Base 快照生成。

---

# 22. Media

Admin：

```text
/admin/media
```

用于统一管理：

- Work Images
- Writing Images
- Lab Images
- Avatar
- Cover
- Other Assets

V1 应建立统一媒体管理能力，而不是把图片路径硬编码到页面中。

> **媒体库不进入 Public 内容。** Public 页面只读取 Knowledge Base 生成快照，
> 在 `/admin/media` 上传的媒体不会出现在任何 Public 页面；当前快照的 `gallery` 恒为空，
> 封面地址由 Knowledge Base 直接给出。闭环需要 Knowledge Base 支持媒体引用，尚未实现
> （见 docs/CONTENT-PIPELINE.md 的「媒体与 Public 内容」）。

---

# 23. Messages

Contact Form 提交的数据进入：

```text
/admin/messages
```

支持：

- 查看（列表 + 详情）
- 标记已读
- 标记未读
- 归档（`ARCHIVED`）

不提供删除接口（`GET /api/v1/admin/messages`、`GET .../:id`、`PATCH .../:id`）。
访客提交内容不可被后台改写；后台只保存 `name` / `email` / `subject` / `message` /
`status` / `ipHash`，不保存原始 IP 与 User-Agent。

---

# 24. Settings

Admin：

```text
/admin/settings
```

当前为只读页面，展示公开设置（来自 `GET /api/v1/settings/public`）：

- Site Title
- Description
- Contact Email
- Location
- Default Locale
- Availability

> 没有 `/api/v1/admin/settings` 写接口；Social Links / SEO / Language / Site Status
> 等写能力尚未实现。

---

# 25. 用户流程

## 25.1 普通访问

```text
Home
 ↓
Hero
 ↓
Intro
 ↓
Work
 ↓
Lab
 ↓
Writing
 ↓
Experience
 ↓
Contact
```

---

## 25.2 查看项目

```text
Home
 ↓
Selected Work
 ↓
Work
 ↓
Work Detail
 ↓
GitHub / Demo
```

---

## 25.3 阅读文章

```text
Home
 ↓
Writing
 ↓
Writing Detail
 ↓
Related Writing
```

---

## 25.4 联系

```text
Home
 ↓
Contact
 ↓
Contact Form
 ↓
Submit
 ↓
Success
```

---

# 26. 内容模型

核心内容类型：

```text
Work
Lab
Writing
Experience
Category
Tag
Media
ContactMessage
User
SiteSetting
```

> Work / Lab / Writing / Experience / Category / Tag 的**展示内容**来自 Knowledge Base
> 生成快照；PostgreSQL 中的同名表作为历史迁移数据保留，Public 不再读取
> （见 docs/ARCHITECTURE.md §17、§24）。

---

# 27. 权限

V1 暂定：

```text
Admin
```

Admin 才能：

- 登录后台
- 只读查看 Knowledge Base 内容快照
- 上传 / 编辑 alt / 删除媒体
- 管理消息（改状态）
- 查看公开设置

Admin **不能**（能力已下线或未实现）：

- 创建内容
- 编辑内容
- 删除内容
- 发布内容
- 修改网站设置
- 写入 Knowledge Base

普通访客：

```text
Public / Visitor
```

只能：

- 查看公开内容
- 提交 Contact Message

---

# 28. SEO

V1 必须支持基础 SEO。

包括：

- Page Title
- Meta Description
- Canonical URL
- Open Graph
- Twitter/X Card
- Sitemap
- robots.txt
- Semantic HTML
- Writing metadata

每个：

```text
Work
Lab
Writing
```

都应支持独立 SEO 信息。

---

# 29. Responsive

必须支持：

```text
Desktop
Tablet
Mobile
```

重点保证：

- Navigation
- Hero
- Work Showcase
- Lab
- Writing
- Contact
- Admin

在移动端仍然具有完整体验。

---

# 30. Performance

动画和视觉效果不能以牺牲性能为代价。

必须考虑：

- Lazy Loading
- Image Optimization
- Code Splitting
- Animation Optimization
- Mobile Performance
- Loading State
- Error State

对于低性能设备，应允许降低部分视觉效果。

> 当前前端动效为 CSS + `requestAnimationFrame`，未使用 GSAP / Lenis / Three.js / WebGL，
> 因此不存在 WebGL 降级路径；图片优化管线仍未实现（见 docs/ARCHITECTURE.md §29、§33、§34）。
> 生成快照（`frontend/app/data/content.generated.ts`，约 117KB 双语内容）目前仍全量打入
> 所有路由的客户端包，尚未按 locale 拆分或按需加载。

---

# 31. Accessibility

V1 应满足基本 Web Accessibility 要求：

- Keyboard Navigation
- Focus State
- Semantic HTML
- Alt Text
- Color Contrast
- Reduced Motion Support
- Form Accessibility

如果用户启用了：

```text
prefers-reduced-motion
```

应减少非必要动画。

---

# 32. Security

Admin 系统必须考虑：

- Password Hashing
- Authentication
- Authorization
- Input Validation
- XSS Protection
- CSRF 风险控制
- Rate Limiting
- CORS
- SQL Injection 防护
- Secure Cookie / Token
- Environment Secrets
- File Upload Validation

敏感配置不得提交到 Git。

已落地的关键约束：

- Access Token 只走 `Authorization: Bearer`；Refresh Token 只走 HttpOnly Cookie
  （`Path=/api/v1/auth`、`SameSite=Strict`）
- Admin API 同时由 `JwtAuthGuard` + `AdminRoleGuard` 保护；Guard 以数据库用户状态与当前角色为准
- 登录 5 次 / 15 分钟、刷新 30 次 / 15 分钟限流；登录对未知账号执行 dummy 校验以对齐耗时
- 生产环境拒绝 `JWT_SECRET === JWT_REFRESH_SECRET`，拒绝通配符 CORS
- JSON / urlencoded 请求体上限 `1mb`
- `/admin` 与 `/admin/*` 由 Caddy 注入 `X-Robots-Tag: noindex, nofollow`；
  `robots.txt` 使用 `Disallow: /admin`

> 已知限制：登出只清除 refresh Cookie，无状态 access token 在 TTL 内仍有效
> （无撤销列表 / 会话表）。

---

# 33. Error Handling

系统必须具备：

```text
404
500
Network Error
API Error
Form Error
Upload Error
Authentication Error
Permission Error
```

同时提供友好的用户反馈。

---

# 34. Loading States

所有异步页面至少需要考虑：

```text
Loading
Success
Empty
Error
```

例如：

```text
Writing Loading
Writing Empty
Writing Error
```

不能只设计成功状态。

---

# 35. V1 范围

## P0 — 必须完成

### 前台

- Home
- About
- Work
- Work Detail
- Lab
- Lab Detail
- Writing
- Writing Detail
- Experience
- Contact

### 多语言

- 中文
- English
- 中文默认

### Admin

- Login
- Dashboard
- Content Source（只读 Knowledge Base 快照）
- Media（上传 / alt / 删除）
- Messages（查看 + 改状态）
- Settings（只读）
- Category / Tag（占位页）

> 不在 V1 范围：Admin 内的 Work / Lab / Writing / Experience CRUD 与内容发布
> （已下线，见 §17–§20）。

### 工程能力

- Responsive
- SEO
- Loading
- Error Handling
- Authentication
- Authorization
- Security
- Testing
- Production Build
- Deployment

---

# 36. P1 功能

V1 完成后可以增加：

- Search
- Analytics
- GitHub API
- RSS
- Newsletter
- Comments
- Advanced WebGL
- AI Content Assistant
- AI Search
- GitHub Activity
- External Data Integration

---

# 37. 明确不在 V1 的功能

为了避免项目无限膨胀，以下暂不作为 V1 核心需求：

- 用户注册系统
- 多角色复杂权限
- 社交系统
- 评论社区
- Newsletter 系统
- 复杂 Analytics 平台
- 电商支付
- 在线课程
- 大型 SaaS 功能

---

# 38. V1 完成定义

Eson_web V1 只有在以下条件全部满足时，才认为完成：

```text
[ ] 前台所有 P0 页面完成
[ ] Admin 完成
[ ] 数据库完成
[ ] API 完成
[ ] 前后端完成真实连接
[ ] 中文完成
[ ] English 完成
[ ] Responsive 完成
[ ] SEO 完成
[ ] Loading / Empty / Error 完成
[ ] Authentication 完成
[ ] Security 基础能力完成
[ ] Unit Test 完成
[ ] Integration Test 完成
[ ] E2E Test 完成
[ ] Production Build 成功
[ ] Deployment 成功
[ ] Production 环境验证通过
```

---

# 39. 产品核心原则

## Principle 01

> **Content First**

视觉服务于内容，而不是反过来。

---

## Principle 02

> **Engineering Quality**

网站本身必须体现软件工程质量。

---

## Principle 03

> **Interactive but Controlled**

有交互，但不堆砌动画。

---

## Principle 04

> **Personal Brand**

网站不是模板化 Portfolio。

---

## Principle 05

> **Built to Evolve**

架构必须允许未来持续扩展。

---

## Principle 06

> **Production Ready**

V1 不是 Demo。

V1 必须能够：

> **真实使用、真实管理、真实部署。**

---

# 40. 下一阶段

PRD 确认后进入：

```text
PHASE 1
PRD
      ↓
PHASE 2
UI / UX
      ↓
PHASE 3
System Architecture
      ↓
PHASE 4
Database
      ↓
PHASE 5
API Contract
      ↓
PHASE 6
Project Initialization
      ↓
PHASE 7
Backend
      ↓
PHASE 8
Frontend
      ↓
PHASE 9
Integration
      ↓
PHASE 10
QA
      ↓
PHASE 11
Code Review
      ↓
PHASE 12
Deployment
```

---

# 41. 当前状态

```text
Project Name       Eson_web
Brand              ESON
Product Type       Personal Brand Website
Audience            Multiple
Positioning        AI-Enhanced Digital Product Developer
Frontend Direction  Vue
Language            Chinese + English
Default Language    Chinese
Visual              Signal Ledger / Operational Editorial
Admin               Yes
V1                  Production Ready
Sitemap             Defined
PRD                 V1 Draft
```

**Next Document:**

`docs/DESIGN.md`

用于正式定义：

- Visual Direction
- Design System
- Typography
- Color System
- Spacing
- Grid
- Components
- Motion
- Hero
- Navigation
- Work
- Lab
- Writing
- Responsive UI
- Mobile UI
- Accessibility
- Interaction Rules
