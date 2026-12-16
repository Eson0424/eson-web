# Eson_web — System Architecture

> Project: Eson_web  
> Brand: ESON  
> Document: Architecture Specification  
> Version: 1.0  
> Status: Approved  
> Language: Chinese / English  
> Default Locale: zh-CN

---

# 1. Document Purpose

本文档定义 Eson_web 的正式技术架构。

ARCHITECTURE.md 是连接产品设计与实际工程实现的核心技术文档。

它负责回答：

- 系统由哪些部分组成
- 前端和后端如何划分
- 数据如何流动
- 前后端如何通信
- 用户如何认证
- 内容如何组织
- 多语言如何实现
- 媒体资源如何存储
- SEO 如何实现
- 如何测试
- 如何部署
- Codex 应该如何参与开发

本文档不负责定义具体数据库字段。

数据库结构由：

```text
docs/DATABASE.md
```

定义。

API Contract 由：

```text
docs/API.md
```

定义。

视觉规范由：

```text
docs/DESIGN.md
```

定义。

产品需求由：

```text
docs/PRD.md
```

定义。

---

# 2. Architecture Principles

Eson_web 遵循以下核心工程原则。

## 2.1 Content First

网站首先是一个个人品牌与内容系统，其次才是视觉实验。

不能为了动画、WebGL 或视觉效果牺牲：

- 内容可读性
- SEO
- Accessibility
- Performance
- Mobile usability

---

## 2.2 Frontend / Backend Separation

Frontend 和 Backend 必须保持独立。

```text
frontend/
backend/
```

Frontend 不允许直接访问数据库。

所有业务数据必须通过 Backend API 获取。

---

## 2.3 API First

Frontend 与 Backend 通过明确的 API Contract 通信。

禁止：

```text
Frontend → Database
```

允许：

```text
Frontend
   ↓
REST API
   ↓
Backend
   ↓
Database
```

---

## 2.4 Type Safety

核心代码使用 TypeScript。

```text
Frontend → TypeScript
Backend  → TypeScript
```

数据库模型由 Prisma Schema 定义。

API DTO 必须具有明确类型。

---

## 2.5 Production Ready

V1 必须具备真实部署能力。

不能只完成：

```text
Demo
Prototype
Static Mock
```

而必须具备：

```text
Authentication
Database
API
Admin
Content Source（生成快照的只读 Admin 入口）
Error Handling
Validation
Testing
Deployment
```

> 内容编辑能力位于仓库外的 `ESON-Knowledge-Base`；本仓库的 Admin 不写业务内容（§15、§18）。

---

## 2.6 Progressive Enhancement

基础网站功能必须在没有高级视觉效果的情况下正常工作。

例如：

```text
动效不可用（prefers-reduced-motion / CSS 动画未生效）
        ↓
正常 Hero
```

而不是：

```text
动效不可用
        ↓
页面无法使用
```

---

# 3. High-Level Architecture

系统整体架构：

```text
                           INTERNET
                               │
                               ▼
                    ┌────────────────────┐
                    │      Browser       │
                    └─────────┬──────────┘
                              │
                              ▼
                    ┌────────────────────┐
                    │       Nuxt         │
                    │      Vue 3         │
                    │    TypeScript      │
                    │   SSR / SSG / CSR  │
                    └─────────┬──────────┘
                              │
                         HTTPS / REST
                              │
                              ▼
                    ┌────────────────────┐
                    │      NestJS        │
                    │    TypeScript      │
                    │   REST API v1      │
                    └─────────┬──────────┘
                              │
                    ┌─────────┴─────────┐
                    │                   │
                    ▼                   ▼
             ┌──────────────┐    ┌──────────────┐
             │  PostgreSQL  │    │ Object       │
             │    Prisma    │    │ Storage      │
             └──────────────┘    └──────────────┘
```

---

# 4. Repository Structure

项目采用单仓库结构，但 Frontend / Backend 保持独立。

```text
Eson_web/
│
├── docs/
│   ├── PRD.md
│   ├── DESIGN.md
│   ├── ARCHITECTURE.md
│   ├── DATABASE.md
│   ├── API.md
│   ├── QA.md
│   └── DEPLOYMENT.md
│
├── frontend/
│
├── backend/
│
├── tests/
│
├── docker/
│
├── .github/
│
├── AGENTS.md
├── README.md
├── .gitignore
└── docker-compose.yml
```

---

# 5. Frontend Architecture

## 5.1 Technology

Frontend 使用：

```text
Nuxt
Vue 3
TypeScript
Vue Router
Pinia
Tailwind CSS
@nuxtjs/i18n（strategy: no_prefix）
Axios / Fetch abstraction
CSS + requestAnimationFrame 动效（未使用 GSAP / Lenis / Three.js）
Vitest
```

Nuxt 负责：

- Vue 应用
- Routing
- SSR
- SSG
- SEO
- 页面 Metadata
- Middleware
- Runtime Configuration

---

## 5.2 Frontend Directory

```text
frontend/
│
├── public/
│
├── assets/
│
├── components/
│   ├── ui/
│   ├── common/
│   ├── layout/
│   ├── home/
│   ├── work/
│   ├── lab/
│   ├── writing/
│   └── admin/
│
├── composables/
│
├── layouts/
│   ├── default.vue
│   └── admin.vue
│
├── middleware/
│   └── auth.ts
│
├── pages/
│   ├── index.vue
│   ├── about.vue
│   ├── experience.vue
│   ├── contact.vue
│   │
│   ├── work/
│   │   ├── index.vue
│   │   └── [slug].vue
│   │
│   ├── lab/
│   │   ├── index.vue
│   │   └── [slug].vue
│   │
│   ├── writing/
│   │   ├── index.vue
│   │   └── [slug].vue
│   │
│   └── admin/
│       ├── login.vue
│       ├── index.vue
│       ├── content-source.vue   （唯一权威 Admin 内容入口，只读）
│       ├── categories.vue       （占位页）
│       ├── tags.vue             （占位页）
│       ├── media/
│       ├── messages.vue
│       └── settings.vue
│
├── plugins/
│
├── stores/
│
├── services/
│
├── types/
│
├── utils/
│
├── app.vue
├── nuxt.config.ts
└── package.json
```

> 旧 Admin 内容编辑页（`pages/admin/work|lab|writing|experience/**`）已随旧 CMS 管线一起下线，
> 不再有 `new` / `[id]/edit` 路由；Admin 内容只能通过 `/admin/content-source` 只读查看
> Knowledge Base 快照（见 §17、§18）。

---

# 6. Frontend Layering

Frontend 使用以下层次：

```text
Pages
  ↓
Sections
  ↓
Components
  ↓
UI Primitives
```

业务数据：

```text
Page
 ↓
Composable / Store
 ↓
Service
 ↓
API
```

Public 页面读取生成快照，不经过内容 API：

```text
pages/work/[slug].vue
        ↓
useWorkDetail()
        ↓
useGeneratedContent()
        ↓
frontend/app/data/content.generated.ts
```

Admin 页面仍走完整链路：

```text
pages/admin/content-source.vue
        ↓
useAdminKnowledgeContent()
        ↓
services/knowledge-content.service.ts
        ↓
GET /api/v1/admin/knowledge-content/items
```

> 旧 Public 内容 service（`work|lab|writing|experience.service.ts`）与旧 Admin 内容
> service（`admin-work|lab|writing|experience.service.ts`）已随旧 CMS 管线下线并删除。

---

# 7. Component Architecture

组件分为四层。

## 7.1 UI Primitives

例如：

```text
Button
Icon
Badge
Input
Textarea
Select
Modal
Drawer
Loading
Empty
Error
```

---

## 7.2 Common Components

例如：

```text
Navigation
Footer
Container
SectionHeader
LanguageSwitcher
StatusIndicator
Image
Tag
Pagination
```

---

## 7.3 Domain Components

例如：

```text
WorkItem
WorkHero
WorkMeta
LabItem
LabPreview
WritingItem
WritingMeta
ExperienceItem
```

---

## 7.4 Page Sections

例如：

```text
HomeHero
HomeIntro
SelectedWork
Capabilities
LabSection
WritingSection
ExperienceSection
ContactSection
```

禁止创建巨型：

```text
HomePage.vue
```

将整个首页全部写在一个文件中。

---

# 8. State Management

Pinia 只负责真正需要跨页面共享的状态。

主要包括：

```text
Auth State
Application State
Locale State（如需要）
```

不应该把所有 API 数据全部塞进 Pinia。

例如：

```text
Work List
Writing Detail
Lab Detail
```

默认由页面/composable 管理。

---

# 9. Internationalization

系统支持：

```text
zh-CN
en-US
```

默认：

```text
zh-CN
```

V1 使用同一套页面 URL，通过 locale 状态切换语言。

Frontend 实现统一使用：

```text
@nuxtjs/i18n
strategy: no_prefix
```

例如：

```text
/work
```

根据当前 locale 显示：

```text
中文
English
```

V1 暂不强制使用：

```text
/zh/work
/en/work
```

如果未来 SEO 或国际化需求扩大，再迁移到 locale-prefixed routing。

---

# 10. Content Translation Architecture

内容数据与翻译数据分离。

例如：

```text
Work
 │
 ├── id
 ├── slug
 ├── status
 ├── featured
 │
 └── translations
      ├── zh-CN
      └── en-US
```

同样适用于：

```text
Lab
Writing
Experience
```

禁止大量使用：

```text
title_cn
title_en
content_cn
content_en
summary_cn
summary_en
```

这种设计不利于未来扩展语言。

---

# 11. Rendering Strategy

网站采用混合 Rendering Strategy。

## Public Website

优先：

```text
SSR
SSG
ISR / Cache（未来按需）
```

适用于：

```text
Home
About
Work
Work Detail
Lab
Lab Detail
Writing
Writing Detail
Experience
```

目标：

- SEO
- Fast First Contentful Paint
- Social Preview
- Search Engine Crawling

---

## Admin

Admin 不需要 SEO。

可以主要采用：

```text
CSR
```

因此：

```text
Public Website
    ↓
SEO / SSR oriented

Admin
    ↓
Application / CSR oriented
```

Admin 的具体实现（Phase 4-B.1）：

```text
Nuxt routeRules: /admin/** → { ssr: false }
```

原因：Admin 认证需要 refresh cookie → access token。若在 SSR 阶段换取 token，
access token 会被 pinia state 序列化进 `__NUXT_DATA__`，从而出现在 `/admin/**`
的 HTML 响应体中。改为完全 CSR 后：

- `/admin/**` 的 HTML 只返回 SPA shell，不包含 access token / JWT
- Access token 只存在于浏览器内存（Pinia），刷新页面时用 HttpOnly refresh cookie 重新获取
- Public 站点不受影响，继续保持 SSR

---

# 12. Backend Architecture

Backend 使用：

```text
NestJS
TypeScript
Prisma
PostgreSQL
JWT
Swagger / OpenAPI
```

---

# 13. Backend Directory

```text
backend/
│
├── src/
│   │
│   ├── common/
│   │   ├── constants/
│   │   ├── dto/
│   │   ├── errors/
│   │   ├── filters/
│   │   ├── interceptors/
│   │   ├── logging/
│   │   ├── types/
│   │   └── utils/
│   │
│   ├── config/
│   │
│   ├── content/            （Knowledge Base 管理快照 + 内容导入 CLI）
│   │
│   ├── modules/
│   │   │
│   │   ├── auth/
│   │   ├── users/
│   │   ├── work/            （薄 Controller → KnowledgeContentService）
│   │   ├── lab/             （薄 Controller → KnowledgeContentService）
│   │   ├── writing/         （薄 Controller → KnowledgeContentService）
│   │   ├── experience/      （薄 Controller → KnowledgeContentService）
│   │   ├── knowledge-content/
│   │   ├── taxonomy/
│   │   ├── media/
│   │   ├── contact/
│   │   ├── settings/
│   │   └── admin/
│   │
│   ├── prisma/
│   │
│   ├── app.module.ts
│   └── main.ts
│
├── prisma/
│   ├── schema.prisma
│   └── migrations/
│
├── test/
│
├── package.json
└── tsconfig.json
```

---

# 14. Backend Module Architecture

每一个业务模块遵循：

```text
Controller
    ↓
Service
    ↓
Prisma
    ↓
Database
```

例如（运维数据，如联系消息）：

```text
AdminContactController
      ↓
AdminContactService
      ↓
PrismaService
      ↓
PostgreSQL
```

Public 内容不再走这条链路，而是读取生成快照：

```text
WorkController
      ↓
KnowledgeContentService
      ↓
backend/src/content/knowledge-content.generated.ts
```

Controller：

- 接收 HTTP 请求
- 参数验证
- 调用 Service
- 返回结果

Service：

- 业务逻辑
- 权限相关业务判断
- 数据处理
- Transaction orchestration

Prisma：

- 数据库访问

> Controller 不得直接访问 Prisma：`admin-reference.controller.ts` 的分类 / 标签查询已下沉到
> `admin-reference.service.ts`。旧的 `work|lab|writing|experience.service.ts` 与
> `modules/admin/{work,lab,writing,experience}/**`、`modules/admin/shared/**` 已删除。

---

# 15. Public / Admin Boundary

系统分为两个权限区域。

```text
PUBLIC
ADMIN
```

Public 只允许访问公开数据。

Admin 当前可以：

```text
Read（Knowledge Base 快照内容、统计、引用选项、消息、公开设置）
Update（联系消息状态）
Upload / Update alt / Delete（媒体库）
```

Admin 当前**不具备**：

```text
Create / Update / Delete / Publish / Unpublish 业务内容
写入 Knowledge Base
```

> 业务内容（Work / Lab / Writing / Experience 等）的唯一事实源是外部
> `ESON-Knowledge-Base` 生成的快照；仓库内没有安全的 Knowledge Base 写入通道，
> 因此 Admin 是只读内容入口（见 §17、§18 与 docs/CONTENT-PIPELINE.md）。

---

# 16. API Architecture

API Base URL：

```text
/api/v1
```

例如：

```text
/api/v1/work
/api/v1/lab
/api/v1/writing
/api/v1/contact
/api/v1/auth
```

---

# 17. Public API

> **2026-11-16 content boundary:** Work / Lab / Writing / Experience Public API
> reads the generated `published + public` Knowledge Base snapshot. 旧 PostgreSQL
> 内容 service 与旧 Admin 内容 CRUD 已下线删除，Public 不再有任何数据库内容来源。

主要公共 API：

```text
GET /api/v1/work
GET /api/v1/work/:slug

GET /api/v1/lab
GET /api/v1/lab/:slug

GET /api/v1/writing
GET /api/v1/writing/:slug

GET /api/v1/experience

GET /api/v1/categories
GET /api/v1/tags

POST /api/v1/contact
```

Public API 默认只返回：

```text
published
```

状态的数据。

Draft / Archived / restricted 数据不能通过 Public API 暴露。

`/api/v1/categories` 与 `/api/v1/tags` 由 `TaxonomyService` 委托
`KnowledgeContentService` 从同一快照派生，因此返回的 slug 可直接用于
`/work`、`/lab`、`/writing` 的 `category` / `tag` 过滤。

Admin 统一内容源：

```text
GET /api/v1/admin/knowledge-content/meta
GET /api/v1/admin/knowledge-content/items
GET /api/v1/admin/knowledge-content/items/:kind/:id
```

这些端点必须同时经过 JWT 与 ADMIN role guard，读取部署镜像内的完整管理快照。
它们是只读端点：没有对应的 POST / PATCH / DELETE。

---

# 18. Admin API

Admin API：

```text
POST   /api/v1/auth/login
POST   /api/v1/auth/logout
POST   /api/v1/auth/refresh
GET    /api/v1/auth/me
```

Admin 内容（只读，Knowledge Base 管理快照）：

```text
GET    /api/v1/admin/knowledge-content/meta
GET    /api/v1/admin/knowledge-content/items
GET    /api/v1/admin/knowledge-content/items/:kind/:id
```

Admin 运维数据：

```text
GET    /api/v1/admin/stats
GET    /api/v1/admin/categories
GET    /api/v1/admin/tags
GET    /api/v1/admin/media
POST   /api/v1/admin/media
PATCH  /api/v1/admin/media/:id
DELETE /api/v1/admin/media/:id
GET    /api/v1/admin/messages
GET    /api/v1/admin/messages/:id
PATCH  /api/v1/admin/messages/:id
```

> `/api/v1/admin/categories` 与 `/api/v1/admin/tags` 是只读引用选项，数据来自旧
> PostgreSQL taxonomy 表（`AdminReferenceService`），**不是** Knowledge Base 快照；
> Public 的分类 / 标签由 `/api/v1/categories`、`/api/v1/tags` 从快照派生。
> 当前没有 `/api/v1/admin/settings` 写接口：`/admin/settings` 页面只读
> `GET /api/v1/settings/public`。
> Media 已实现（Phase 4-F.3，资源路径 `/api/v1/admin/media`，见 §28）。

**已下线（retired，不是 deprecated）**：旧 Admin 内容 CRUD

```text
/api/v1/admin/works        （全部 verb / 路由）
/api/v1/admin/labs         （全部 verb / 路由）
/api/v1/admin/writings     （全部 verb / 路由）
/api/v1/admin/experiences  （全部 verb / 路由）
```

这些端点的 Controller / Service / DTO / e2e spec 已从仓库删除，路由不再注册，
请求返回普通 404（没有 410 兼容 stub）。对应的旧 Admin 编辑页
（`pages/admin/work|lab|writing|experience/**`）与旧前端 service / composable /
form util 也一并删除。写入业务内容的唯一途径是外部 `ESON-Knowledge-Base`，
本仓库不提供该写入通道。

所有后台 API 必须位于：

```text
/api/v1/admin/*
```

禁止使用 `POST /api/v1/work` 这类 Public 路径承担 Admin 操作。

认证接口（`/api/v1/auth/*`）保持独立命名空间。

具体 API Contract 由：

```text
docs/API.md
```

定义。

---

# 19. API Response Convention

API 必须保持统一响应结构。

成功：

```json
{
  "success": true,
  "data": {},
  "meta": null
}
```

列表：

```json
{
  "success": true,
  "data": [],
  "meta": {
    "page": 1,
    "pageSize": 12,
    "total": 100,
    "totalPages": 9
  }
}
```

错误：

```json
{
  "success": false,
  "data": null,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request",
    "details": []
  },
  "meta": null
}
```

分页参数统一使用 `page` 与 `pageSize`（默认 `pageSize = 12`，最大 `100`），不使用 `limit`。

错误 Code 必须稳定。

Frontend 不应该依赖容易变化的 message 文本判断业务状态。

---

# 20. Authentication

Admin 使用：

```text
JWT
```

凭证传输规则：

```text
Access Token  → 响应体返回，请求时使用 Authorization: Bearer
Refresh Token → 仅通过 HttpOnly Cookie 传输
```

Refresh Cookie 属性（`backend/src/common/utils/cookies.ts`）：

```text
name       refresh_token
httpOnly   true
sameSite   strict
path       /api/v1/auth        （clearRefreshCookie 使用同一 path）
secure     NODE_ENV=production 时为 true
maxAge     JWT_REFRESH_TTL
```

Cookie 值解码失败（非法百分号编码）按「未携带 Cookie」处理并返回 401，不产生 500。

禁止将 Refresh Token 存入 localStorage 或任何可被 JavaScript 读取的位置。

认证流程：

```text
Admin Login
     ↓
POST /auth/login
     ↓
NestJS Auth
     ↓
Verify Password
     ↓
Issue Token
     ↓
Authenticated Session
```

Protected Request：

```text
Browser
   ↓
Auth Credential
   ↓
NestJS Auth Guard
   ↓
Role Guard
   ↓
Controller
```

Guard 校验（`JwtAuthGuard`）：

- `sub` 与 `role` claim 必须是非空字符串；缺失或类型不符直接 401（不再有 `?? 'ADMIN'` 缺省角色）
- 以数据库为准加载用户：用户不存在、`isActive !== true` 或 `user.role !== payload.role` 时拒绝，
  因此停用账号或变更角色后旧 access token 立即失效
- `AdminRoleGuard` 仍要求 `request.user.role === 'ADMIN'`

登录与刷新防护：

- 不存在 / 已停用账号同样执行一次 dummy `argon2.verify`，对齐响应耗时，避免时序枚举账号
- `POST /api/v1/auth/login`：5 次 / 15 分钟；`POST /api/v1/auth/refresh`：30 次 / 15 分钟
- 生产环境拒绝 `JWT_SECRET === JWT_REFRESH_SECRET`（`readEnv()` fail-fast，错误只含键名）

**登出限制（decision D-8）**：`POST /api/v1/auth/logout` 只清除 refresh Cookie。
Access Token 是无状态 JWT，登出后仍在 TTL（默认 900 秒）内有效；仓库内**没有**
token 撤销列表 / `tokenVersion` / 会话表（未做 Prisma 迁移）。如需「登出即失效」，
必须先做 Schema 变更并单独评审迁移与回滚。

---

# 21. Password Security

密码禁止明文存储。

数据库只保存：

```text
passwordHash
```

必须使用成熟 Password Hashing 算法。

禁止：

```text
password
plainPassword
```

直接进入数据库。

---

# 22. Authorization

V1 主要角色：

```text
ADMIN
```

架构必须允许未来扩展：

```text
SUPER_ADMIN
EDITOR
AUTHOR
```

权限判断不能散落在 Controller 中。

统一使用：

```text
Guards
Decorators
Permission Service
```

---

# 23. Database Architecture

数据库：

```text
PostgreSQL
```

ORM：

```text
Prisma
```

Database 负责：

```text
Persistent Data
Relations
Constraints
Indexes
Transactions
```

详细结构：

```text
docs/DATABASE.md
```

---

# 24. Core Domain Models

核心领域对象包括：

```text
User
Work
WorkTranslation

Lab
LabTranslation

Writing
WritingTranslation

Experience
ExperienceTranslation

Category
Tag

Media

ContactMessage

SiteSetting
```

具体字段不在 ARCHITECTURE.md 中定义。

> 上述内容表（`Work` / `Lab` / `Writing` / `Experience` 及其 translation / join 表）
> 仍存在于 `schema.prisma` 中，作为历史迁移数据保留；Public 页面与 Public API
> 已不再读取它们（§17）。当前仍在使用的表是 `User`、`Media`、`ContactMessage`、
> `SiteSetting`，以及 Admin 引用选项读取的 `Category` / `Tag`。

---

# 25. Work Domain

Work 表示正式、成熟的项目。

可能包括：

```text
Software Product
AI Agent
Frontend Project
Full-stack Project
Amazon / E-commerce Project
Open Source
Product Design
Business Practice
```

Work 可以：

```text
Featured
Published
Draft
Archived
```

---

# 26. Lab Domain

Lab 表示实验和探索。

例如：

```text
Prototype
AI Experiment
WebGL Experiment
Interaction Experiment
UI Experiment
Technical Research
```

Lab 可以拥有：

```text
Demo
Repository
Video
Interactive Preview
Technical Notes
```

Lab 的视觉表现可以比 Work 更实验性。

---

# 27. Writing Domain

Writing 表示长期内容资产。

类型可以包括：

```text
Technical Writing
Engineering Notes
Tutorial
Case Study
Product Thinking
AI / Agent
Frontend
E-commerce
```

Writing 必须支持：

```text
Draft
Published
Archived
```

---

# 28. Media Architecture

Media 文件不直接存储在 PostgreSQL。

当前实现（Phase 4-F.1 → 4-F.6.2，**IMPLEMENTED**）：

```text
StorageDriver（接口）
├── LocalStorageDriver          本地文件系统（当前使用）
├── UnconfiguredStorageDriver   fail-fast（S3 / 非法驱动名）
└── S3StorageDriver             **DEFERRED / NOT IMPLEMENTED**

StorageService                  门面：object key、public URL、put / delete / exists、本地静态根
```

驱动选择与配置：

```text
STORAGE_DRIVER           local（默认）| s3（未实现 → fail-fast）
MEDIA_LOCAL_ROOT         可选，本地 bucket 根（默认 <backend>/.data）
MEDIA_PUBLIC_BASE_URL    可选，公开 URL 前缀（本地默认 http://localhost:<API_PORT>）
```

> 以上三个变量在 **development / test** 下都有开发友好的 fallback；
> **production 必须显式配置**（缺配置会 fail-fast，见 §28.3）。

object key 策略（不接受客户端传入 key）：

```text
media/<yyyy>/<mm>/<uuid>.<ext>
```

- 扩展名来自**已校验的 MIME**，不来自原始文件名；原始文件名只进 DB 展示字段
- key 必须严格匹配白名单正则；解析磁盘路径时校验结果仍在 bucket 根目录内（目录跳转防护）

本地文件服务：

```text
GET /media/<yyyy>/<mm>/<uuid>.<ext>     只读静态资源（express static）
  index: false / dotfiles: deny / immutable / maxAge 365d
  仅 /media/* 放开 Cross-Origin-Resource-Policy: cross-origin（Public 与 API 不同端口）
```

数据库保存：`storage_key` / `url` / `filename` / `original_filename` / `mime_type` / `size` / `width` / `height` / `alt` / `metadata`。

**明确定位**：

```text
LocalStorageDriver          IMPLEMENTED
S3StorageDriver             DEFERRED（选择 STORAGE_DRIVER=s3 会 fail-fast，不会伪造上传成功）
MinIO runtime integration   DEFERRED（compose 有定义，但当前未运行、应用未接入）
```

上传流程（**IMPLEMENTED**）：

```text
Admin
  ↓
Frontend
  ↓
POST /api/v1/admin/media（multipart）
  ↓
校验（大小 / MIME / 扩展名 / magic bytes / 尺寸）
  ↓
StorageService.put()  ← 失败则不写数据库
  ↓
PostgreSQL media 记录  ← 写库失败时补偿删除已写入的对象
```

上传写入顺序不可颠倒：**先 storage.put() 成功，再创建 DB 记录**；DB 创建失败时执行补偿删除，且补偿失败只记录结构化日志（不外泄细节）。

---

## 28.1 Admin Media Library（IMPLEMENTED）

```text
路由          /admin/media
分页          pageSize = 24（显式传参；后端上限 100）
排序          createdAt DESC（后端固定，前端不提供排序 UI）
能力          上传（JPEG / PNG / WebP / AVIF，≤10MB，≤40MP）
              客户端预检（格式 / 大小 / 像素，best-effort，不是安全边界）
              编辑 alt、删除（被引用 → 409 MEDIA_IN_USE 并展示引用计数）
状态          Loading / Empty / Error + Retry；上传/保存/删除期间禁用按钮
```

> **媒体库不进入 Public 内容**：Public 页面只读取 Knowledge Base 生成快照，
> 管理员上传的媒体不会出现在任何 Public 页面（当前快照的 `gallery` 恒为空，
> 封面地址由 Knowledge Base 直接给出）。闭环需要 Knowledge Base 支持媒体引用，
> 尚未实现。详见 [docs/CONTENT-PIPELINE.md](CONTENT-PIPELINE.md) 的「媒体与 Public 内容」。

---

## 28.2 MediaPicker（组件保留，当前无生产调用方）

```text
接入范围      原为 Work / Lab / Writing 编辑器（Experience 不接入 MediaPicker）
Cover         单选（0..1）；可清除；清空 Cover 不影响 Gallery
Gallery       多选（0..N）；顺序 = mediaIds 数组顺序 → 后端写 sort_order
语义          Confirm = 整体替换选择；Cancel 不改变表单
落库          Picker 只返回选择结果，选择停留在表单状态，随 CMS 保存一起提交
职责边界      Picker 不负责 upload / edit alt / delete；不直接调用任何 CMS API
依赖          无 drag/drop 依赖（排序使用显式控件）
```

> 旧 Admin 内容编辑页已下线（§18），因此 `MediaPickerDialog` / `MediaPickerGrid` /
> `SelectedMediaList` 与 `useAdminMediaPicker` / `useAdminMediaOptions` 目前没有任何
> 页面调用方，只被单元测试覆盖；它们随旧 CMS 表单一起成为历史组件。
> 「选择结果随 CMS 保存一起提交」这条链路已不存在。

---

## 28.3 Production Media Storage（Phase 5-E，**VERIFIED**）

V1 生产媒体存储仍是 `LocalStorageDriver`（**不是**对象存储）：文件写在容器内的挂载卷上，
PostgreSQL 只保存 `storage_key` / `url` / metadata。MinIO / S3 / CDN 均属后续扩展。

生产配置（`docker-compose.prod.yml`）：

```text
STORAGE_DRIVER          local
MEDIA_LOCAL_ROOT        /srv/eson-media
MEDIA_PUBLIC_BASE_URL   由部署环境注入（禁止硬编码域名；生产缺失则启动失败）
volume                  media-data → /srv/eson-media（命名卷，backend 独占）
```

生产环境 fail-fast（Phase 5-E 加固）：

```text
NODE_ENV=production 时
  MEDIA_PUBLIC_BASE_URL 缺失 → 拒绝启动（否则公开 URL 退化成 http://localhost:<API_PORT>）
  MEDIA_LOCAL_ROOT 缺失且驱动为 local → 拒绝启动（否则媒体写进容器可写层，卷失效）
错误只列出配置键名，不含任何值（AGENTS §60）
```

权限模型（非 root，不使用 `chmod 777`）：

```text
runtime user          node（uid=1000）
镜像内预建目录        mkdir -p /srv/eson-media && chown -R node:node /srv/eson-media
命名卷首次初始化      继承镜像目录属主 → node:node
目录模式              755 node:node
```

媒体生命周期不等于容器生命周期（Phase 5-E 实测）：

```text
容器 restart              → 媒体仍可读取
容器 delete + recreate     → 媒体仍可读取（同一命名卷）
镜像 rebuild + recreate    → 媒体仍可读取（卷不受镜像影响）
```

删除语义（不变）：先做 DB 引用检查 → 删存储对象 → 删 DB 行；
被 Work / Lab / Writing 引用时返回 `409 CONFLICT` + `details[0].reason = MEDIA_IN_USE`，
存储文件与 DB 行都保持不变。引用计数读取的是旧 PostgreSQL 内容表
（`work` / `lab` / `writing` 的 `coverMediaId` 与 `*Media` join 表），
这些表已不再决定 Public 内容。

安全边界（Phase 5-E 实测）：

```text
/media/*                没有目录跳转（`..` / 编码 / 反斜杠 / null byte 全部 404）
容器挂载                  仅 media-data → /srv/eson-media（无宿主目录 bind mount）
postgres                  只挂载 postgres-data，不挂载 media-data
API 响应                  不含 storage_key / 绝对路径 / DATABASE_URL / 凭证
客户端                    不能传入 object key（key 由服务端按校验后的 MIME 生成）
```

**未实现 / 延期**：对象存储与 CDN、图片优化管线（§29）。
媒体备份与恢复已在 Phase 5-G 实现（见 §44.2 与 docs/RECOVERY.md），定时调度与 offsite 落地属 Phase 5-H+。

部署依赖（Phase 5-F 已实现）：`MEDIA_PUBLIC_BASE_URL` 默认与站点同域
（`https://<SITE_DOMAIN>`），Caddy 把 `/media/*` 转发到 backend
（见 §44.1）；生产环境不再存在「媒体 URL 指向 localhost / 无法访问」的路径。

---

# 29. Image Optimization

目标（**DEFERRED / NOT IMPLEMENTED**）：Public Website 图片应尽可能

```text
Responsive
Lazy Loaded
Optimized
Compressed
Properly Sized
```

当前实际状态：

```text
Public Cover / Gallery 直接使用快照给出的地址（无 srcset / 无响应式图源生成 / 无压缩或转码 / 无 CDN）
Gallery：裸 <img> + loading=lazy（无 decoding / srcset / width-height），按图片固有比例展示（不裁切）；当前快照 gallery 恒为空
Cover（detail hero）：裸 <img> + loading=eager + fetchpriority=high
```

媒体地址解析（`frontend/app/utils/cover.ts` 的 `resolveMediaUrl(url, apiBase)`）：

```text
相对 /media/...                     → 按当前 API origin 解析
绝对 URL 且 pathname 以 /media/ 开头 → 按当前 API origin 重新解析（按路径判定，与 host 无关）
其它绝对 URL（外链图床、og-image）   → 原样返回
```

生成快照里的封面是写死的生产绝对地址（`https://esonji.cn/media/...`），
因此需要这条按路径重写的规则，换域名 / staging 部署时不会去请求生产媒体域。

图片优化管线属后续工作，当前不应被理解为已实现。

优先使用：

```text
WebP
AVIF
```

根据实际兼容性进行 fallback。

禁止页面无意义加载超大原图。

---

# 30. SEO Architecture

所有公共内容页面必须支持：

```text
title
description
canonical
Open Graph
Twitter/X Card
```

Writing 还需要：

```text
author
publishedAt
updatedAt
```

系统需要提供：

```text
sitemap.xml
robots.txt
```

页面必须使用语义化 HTML。

Cover 与社交分享图（`frontend/app/composables/useCoverMeta.ts`）：

- `app.vue` 提供站点级默认 `og:image` / `og:image:alt` / `twitter:image` / `twitter:image:alt`
- Work / Lab / Writing 详情页通过 `useCoverMeta(cover, altFallback)` 渲染正文封面，
  并用同一 key 覆盖 `og:image` / `twitter:image`；alt 取 `cover.alt`，为空时回退到内容标题
- 无封面时不输出任何条目，页面回退到站点默认图，因此每页只有一个 `og:image`

Admin 抓取边界：

```text
robots.txt            Disallow: /admin（同时覆盖 /admin 与 /admin/**）
Caddy /admin /admin/* 注入响应头 X-Robots-Tag: noindex, nofollow
```

---

# 31. Structured Data

已实现：

```text
Person
WebSite
CollectionPage
CreativeWork / Article
BreadcrumbList
```

工具位于 `frontend/app/utils/structured-data.ts`。

所有注入 `application/ld+json` 的页面必须通过 `serializeJsonLd()` 序列化
（把 `<` 转义为 `\u003c`），不得直接对 `innerHTML` 使用 `JSON.stringify`，
否则内容里的 `</script>` 会提前闭合内联 script。

不要为了 SEO 添加没有真实意义的 Schema。

---

# 32. Performance Architecture

性能优先级：

```text
Content
 ↓
Layout
 ↓
Interaction
 ↓
Animation
 ↓
Advanced Visual Effects
```

而不是：

```text
WebGL
 ↓
Animation
 ↓
Content
```

---

# 33. Animation Architecture

主要动画：

```text
CSS
requestAnimationFrame
```

原则：

```text
transform
opacity
```

优先。

避免频繁触发：

```text
layout
paint
```

---

# 34. WebGL Architecture

当前前端**没有**使用 Three.js / WebGL（未安装依赖，源码无引用）。若未来引入，只允许出现在：

```text
Hero
Lab
Experimental Section
```

禁止为了装饰给普通 UI 添加 WebGL。

WebGL 必须具备：

```text
Fallback
Performance Guard
Reduced Motion Support
Mobile Consideration
```

如果设备性能不足：

```text
WebGL
 ↓
Disable
 ↓
CSS / Static Experience
```

---

# 35. Accessibility

必须支持：

```text
Keyboard Navigation
Focus State
Semantic HTML
ARIA Labels
Color Contrast
Alt Text
Reduced Motion
Form Labels
Error Messages
```

禁止：

```text
Only Color Indicates State
```

例如：

```text
Green = Success
Red = Error
```

必须同时存在：

```text
Icon
Text
Semantic State
```

---

# 36. Reduced Motion

必须支持：

```css
prefers-reduced-motion
```

用户开启 Reduced Motion 后：

```text
Parallax ↓
Cursor Effects ↓
Large Transform ↓
Page Transition ↓
WebGL ↓
```

核心内容与功能必须保持正常。

---

# 37. Loading / Empty / Error

所有异步页面必须考虑：

```text
Loading
Success
Empty
Error
```

例如：

```text
Writing
 ├── Loading
 ├── Writing Items
 ├── Empty
 └── Error
```

不能假设 API 永远成功。

---

# 38. Contact Architecture

Contact 是 Public API。

```text
POST /api/v1/contact
```

必须进行：

```text
Input Validation
Rate Limiting
Spam Protection
Email Validation
Length Validation
```

后台：

```text
Admin
 ↓
Messages
 ↓
Read
 ↓
Archive
```

访客数据最小化（`ContactService.create`）：

```text
保存  name / email（trim + lowercase）/ subject / message / status / ipHash
不存  原始 IP、User-Agent
返回  只含 receipt（id / status / createdAt），不暴露内部字段
```

后台只允许改消息状态（`UNREAD` / `READ` / `ARCHIVED`），访客提交内容不可被改写。

---

# 39. Security Architecture

系统必须防护：

```text
SQL Injection
XSS
CSRF（根据认证方式）
Brute Force
Credential Abuse
File Upload Abuse
Rate Abuse
Unauthorized Admin Access
```

Backend 必须：

```text
Validate Input
Sanitize Where Appropriate
Use Prisma Parameterization
Limit Upload Types
Limit Upload Size
Protect Admin Routes
Rate Limit Sensitive APIs
```

请求体上限（`main.ts`）：JSON 与 urlencoded 均为 `1mb`；超限返回 HTTP 413，
`error.code = VALIDATION_ERROR`（媒体上传仍由专用过滤器返回 `FILE_UPLOAD_ERROR`）。

生产 fail-fast（`backend/src/config/env.ts`，错误只输出键名，不含任何值）：

```text
JWT_SECRET / JWT_REFRESH_SECRET / CONTACT_IP_SALT   必须提供且不得等于 dev 占位值
JWT_SECRET === JWT_REFRESH_SECRET                   拒绝启动
CORS_ORIGIN                                          禁止通配符 "*"
MEDIA_PUBLIC_BASE_URL（以及 local 驱动下的 MEDIA_LOCAL_ROOT）
PORT / JWT_ACCESS_TTL / JWT_REFRESH_TTL              必须为正整数
LOG_LEVEL                                            必须是 pino 合法级别
```

---

# 40. Environment Configuration

禁止把 Secrets 写入 Git。

使用：

```text
.env
.env.local
.env.production
```

示例：

```text
DATABASE_URL=
JWT_SECRET=
JWT_REFRESH_SECRET=
CONTACT_IP_SALT=
LOG_LEVEL=
STORAGE_ENDPOINT=
STORAGE_ACCESS_KEY=
STORAGE_SECRET_KEY=
STORAGE_BUCKET=
```

必须提供：

```text
.env.example
```

但不能包含真实 Secret。

---

# 41. Configuration Rules

环境配置分为：

```text
Development
Test
Production
```

Frontend 使用 Runtime Config。

Backend 使用 Config Module / Environment Variables。

禁止：

```text
Hard-coded API URL
Hard-coded Secret
Hard-coded Database Password
```

---

# 42. Development Environment

推荐：

```text
Node.js
pnpm
Docker Desktop
WSL2
PostgreSQL
Git
```

本地 PostgreSQL 通过 Docker Compose 运行（**当前唯一必需的基础设施服务，已实际运行验证**）。
compose 中另有 MinIO 服务定义，但**当前未运行、应用也未接入**（对象存储属 deferred）；
本地媒体默认写入后端文件系统的 `backend/.data`。
本地 compose 的端口只绑定回环地址（PostgreSQL `127.0.0.1:5432`、
MinIO `127.0.0.1:9000` / `127.0.0.1:9001`），backend 服务也不再 `depends_on: minio`。

开发环境：

```text
Browser
   │
   ├── Nuxt
   │
   └── NestJS
          │
          ▼
      PostgreSQL
```

---

# 43. Docker Architecture

开发/部署支持 Docker。

主要服务：

```text
frontend
backend
postgres
minio      （可选 / 当前未运行；应用未接入）
```

生产编排（`docker-compose.prod.yml`，Phase 5-B / 5-F）额外包含：

```text
caddy      HTTPS 反向代理（80/443 唯一对外入口，见 §44.1）
```

生产环境可以根据部署平台拆分。

---

# 44. Deployment Architecture

推荐生产结构：

```text
                    Internet
                       │
                       ▼
                Reverse Proxy
                       │
             ┌─────────┴─────────┐
             │                   │
             ▼                   ▼
          Frontend              API
           Nuxt                NestJS
             │                   │
             ├──── public snapshot ──── management snapshot
             │                   │
             ▼                   ▼
       Public pages       Admin content / API guards
             │                   │
             └─────────┬─────────┘
                       │
                       ▼
       Operational data: PostgreSQL / media
                       │
                       ▼
                 Object Storage
```

域名结构推荐：

```text
www.example.com
api.example.com
```

Admin：

```text
www.example.com/admin
```

V1 不强制使用独立 Admin 域名。

数据库发布（Phase 5-D 已实现）：

```text
生产库必须是全新空库 → prisma migrate deploy → 禁止 seed → Admin Bootstrap 创建唯一管理员
（migration 使用 build 阶段镜像执行；管理员初始化见 docs/DATABASE.md §73.1 / §75.1）
```

## 44.1 Production Edge / HTTPS（Phase 5-F）

V1 生产边缘是 **单域名 + Caddy automatic HTTPS**（不引入 Nginx / Traefik / CDN / 隧道）：

```text
Internet
  ↓  :80 → 308 redirect
Caddy :443
  ├── /api/*   → backend:3001    REST API（/api/v1/*）
  ├── /media/* → backend:3001    本地媒体只读静态路由（§28.3）
  └── 其它      → frontend:3000   Public SSR + /admin/*（Admin 由 Nuxt CSR 处理）
```

域名不写死在仓库：`SITE_DOMAIN` 由部署环境注入（`docker-compose.prod.yml` 的必需变量），
`docker/caddy/Caddyfile` 只引用 `{$SITE_DOMAIN}`；证书与私钥只存在于 `caddy-data` /
`caddy-config` 卷，仓库与镜像中都没有私钥。

由 `SITE_DOMAIN` 派生的运行时配置（需要拆分域名时用同名变量显式覆盖）：

```text
CORS_ORIGIN            https://<SITE_DOMAIN>
NUXT_PUBLIC_API_BASE   https://<SITE_DOMAIN>/api/v1     浏览器请求
NUXT_PUBLIC_SITE_URL   https://<SITE_DOMAIN>            canonical / OG / JSON-LD
MEDIA_PUBLIC_BASE_URL  https://<SITE_DOMAIN>            媒体公开前缀
NUXT_API_BASE_SERVER   http://backend:3001/api/v1       仅 SSR（Docker 内网直达）
```

SSR 与浏览器使用不同的 API base：SSR 走 Docker 内网，避免生产环境经公网入口「回环」
到 Caddy（依赖宿主机 DNS/NAT 与证书信任，任一环节不同都会让 SSR 数据加载失败）；
浏览器始终走公开 HTTPS origin，保持同源（无跨域、Cookie 为第一方）。

网络边界（`docker-compose.prod.yml`）：

```text
caddy      edge + app
frontend   edge + app
backend    app + internal
postgres   internal（无宿主端口映射）
```

Caddy 不接入 `internal`，因此无法直接访问 PostgreSQL；没有任何服务挂载 Docker socket。

代理头与客户端 IP：

- Caddy 自动设置 `X-Forwarded-For` / `X-Forwarded-Proto` / `X-Forwarded-Host` 并保留 `Host`
- backend 设 `trust proxy = 1`，`@Ip()` / `req.ip` 取 Caddy 追加的真实客户端 IP
  （客户端伪造的 `X-Forwarded-For` 条目不生效）；contact IP 哈希与 5 req/hour 限流按真实客户端分桶
- 绝对 URL（canonical / OG / JSON-LD / media）不依赖请求协议，全部来自上述显式 HTTPS 配置

安全响应头（Caddy 统一注入，覆盖上游响应）：

```text
Strict-Transport-Security  max-age=31536000（暂不含 includeSubDomains）
X-Content-Type-Options     nosniff
Referrer-Policy            strict-origin-when-cross-origin
Permissions-Policy         camera=(), microphone=(), geolocation=(), payment=(), usb=()
X-Frame-Options            SAMEORIGIN
Server                     移除（不暴露 Caddy 版本）
X-Robots-Tag               noindex, nofollow（仅 /admin 与 /admin/*，不改变路由转发）
```

`/admin/**` 是 CSR shell，页面内的 `useSeoMeta({ robots: 'noindex' })` 只在客户端执行，
因此由代理注入响应头，保证 HTML 响应本身即带 noindex；`robots.txt` 同时
`Disallow: /admin`（覆盖 `/admin` 与子路径）。

**CSP 暂未启用（deferred）**：Nuxt SSR 需要内联 hydration payload 与内联样式，
未经验证的严格 CSP 会直接破坏站点与视觉效果；引入 CSP 必须先做 nonce/hash 方案与全站回归。

本地 TLS 验证 vs 公网 HTTPS：

- 本地：`CADDY_TLS_DIRECTIVE="tls internal"`（Caddy 内部 CA），仅本机验证，**不代表生产 HTTPS**
- 生产：该变量必须留空（= automatic HTTPS，Let's Encrypt / ZeroSSL 自动申请与续期）
- 公网证书能否签发取决于真实域名与 DNS，属部署环境条件，不在仓库内验证

## 44.2 Backup / Recovery（Phase 5-G）

备份是**运维工具链**，不进入应用运行时：`docker-compose.prod.yml` 中 `backup` 与
`backup-retention` 都是 `profiles: ['ops']` 的一次性服务，只有 `docker compose run` 才会执行。

```text
postgres-data ──pg_dump -Fc──┐
                             ├── backup-data volume（独立卷，/backups，权限 0700/0600）
media-data ────tar.gz + manifest──┘

backup            postgres:17-alpine（pg_dump / pg_restore / tar）
                  挂载 docker/backup（只读脚本）+ backup-data + media-data（只读）
backup-retention  node:24-slim（保留策略，network_mode: none，只挂 backup-data）
```

约束：

- 备份卷与 `postgres-data` / `media-data` 完全分离，且不被 backend / frontend / caddy / postgres 挂载
- 备份脚本不进入任何应用镜像（只读挂载）；备份产物不进入 Git（`.gitignore`）
- 备份容器对媒体卷是**只读**挂载，无法写坏线上媒体
- 恢复脚本内置隔离保护：拒绝恢复进 `eson_web` / 源库 / 已存在的库；
  媒体恢复拒绝直接覆盖线上 `MEDIA_ROOT`（需要显式 `ALLOW_RESTORE_OVER_LIVE_MEDIA=1`）
- 恢复后必须通过 `verify-recovery.sh`（schema / 行数 / 关系 / admin / DB↔File / 孤儿文件）

媒体一致性：数据库中的 `media.storage_key` 必须与恢复后的文件路径逐一对得上
（文件存在、大小一致、magic bytes 与 `mime_type` 一致），且恢复目录中不允许出现孤儿文件。

完整操作步骤、RPO/RTO 与灾难恢复清单见 [docs/RECOVERY.md](RECOVERY.md)。

---

# 45. Deployment Environments

至少包含：

```text
Local
Staging
Production
```

流程：

```text
Feature
   ↓
Development
   ↓
Test
   ↓
Staging
   ↓
Production
```

---

# 46. Logging

Backend 使用 pino 结构化日志（`backend/src/common/logging/pino-logger.service.ts`，
通过 `app.useLogger(...)` 接管 Nest Logger），生产输出 JSON。

日志级别由 `LOG_LEVEL` 控制（`fatal|error|warn|info|debug|trace|silent`，生产默认 `info`，
非生产默认 `debug`；非法值启动即失败）。

请求日志（`main.ts` 中间件）在响应结束时记录：

```text
event = http.request
requestId（复用合法的 x-request-id，否则随机 UUID；并回写 x-request-id 响应头）
method
path
status
durationMs
userId（已认证请求）
```

不记录 query、header 与 body，因此 token / cookie / 密码不会进入日志。

`requestId` 只在入站 `x-request-id` 匹配 `/^[A-Za-z0-9._-]{1,100}$/` 时复用，否则使用 `randomUUID()`。

脱敏（pino `redact`，censor 为 `[REDACTED]`）覆盖
`password`、`passwordHash`、`token`、`accessToken`、`refreshToken`、`secret`、
`authorization`、`cookie`，以及对应的 `*.` 与 `headers.` 变体。

认证事件由 AuthService 记录（登录成功 / 登录失败 / 刷新成功 / 刷新失败），只记录事件与 userId。
登出不写日志（`AuthController.logout` 只清除 refresh Cookie）。

至少记录：

```text
Request
Response Status
Error
Duration
Authentication Event
```

> **没有 Admin 内容写操作审计日志**：旧 Admin 内容 CRUD 已下线（§18），
> Admin 对 Knowledge Base 快照只有只读访问，因此不存在可审计的写入事件。

禁止记录：

```text
Password
JWT Secret
Sensitive Credentials
```

---

# 47. Error Handling

Backend 使用统一 Exception Filter。

错误分类：

```text
400 Bad Request
401 Unauthorized
403 Forbidden
404 Not Found
409 Conflict
413 Payload Too Large
415 Unsupported Media Type
422 Unprocessable Entity
429 Too Many Requests
500 Internal Server Error
503 Service Unavailable
```

状态到稳定错误码的映射（`all-exceptions.filter.ts`）：

```text
400 / 413 / 415 / 422 → VALIDATION_ERROR
401                    → UNAUTHORIZED
403                    → FORBIDDEN
404                    → NOT_FOUND
409                    → CONFLICT
429                    → RATE_LIMITED
503                    → SERVICE_UNAVAILABLE
其它                    → INTERNAL_ERROR
Prisma P2002 / P2003   → 409 CONFLICT
Prisma P2025           → 404 NOT_FOUND
```

健康检查：数据库不可达时返回 HTTP 503 + `success: false` +
`error.code = SERVICE_UNAVAILABLE` + `details: [{ dependency: 'database', status: 'down' }]`，
不伪造 `success: true`，也不泄露连接串或凭据。

Frontend 根据：

```text
HTTP Status
Error Code
```

显示适当状态。

---

# 48. Testing Architecture

测试分为：

```text
Unit
Integration
E2E
```

Frontend：

```text
Vitest（frontend/tests/unit）
```

当前没有跨端 / 浏览器 E2E 用例（Playwright 只作为 Vitest 的传递依赖存在）。

Backend：

```text
Unit Test
Integration Test
E2E Test
```

---

# 49. Critical E2E Flows

V1 至少覆盖：

## Public

```text
Home
 ↓
Work
 ↓
Work Detail
 ↓
Lab
 ↓
Writing
 ↓
Writing Detail
 ↓
Contact
```

## Language

```text
Chinese
 ↓
Switch English
 ↓
Content changes
 ↓
Switch Chinese
```

## Admin

```text
Login
 ↓
Dashboard
 ↓
Content Source（只读 Knowledge Base 快照）
 ↓
Media Library（上传 / alt / 删除）
 ↓
Messages（改状态）
 ↓
Public Website
 ↓
Verify Content（内容版本一致）
```

> Admin 不存在「Create / Edit / Publish 内容」流程：内容变更只能发生在外部
> `ESON-Knowledge-Base`，再通过生成快照发布（见 docs/CONTENT-PIPELINE.md）。

## Contact

```text
Visitor
 ↓
Submit Contact
 ↓
Validation
 ↓
Success
 ↓
Admin Messages
```

---

# 50. CI Architecture

未来 CI 至少执行：

```text
Install
 ↓
Lint
 ↓
Type Check
 ↓
Unit Test
 ↓
Build
 ↓
E2E
```

如果任何关键步骤失败：

```text
Build / Merge
   ↓
Blocked
```

---

# 51. Git Architecture

主分支：

```text
main
```

开发集成：

```text
develop
```

功能分支：

```text
feature/*
```

修复：

```text
fix/*
```

紧急生产修复：

```text
hotfix/*
```

推荐：

```text
feature/work-management
feature/admin-auth
feature/writing
fix/contact-validation
```

---

# 52. Commit Convention

推荐 Conventional Commits：

```text
feat:
fix:
refactor:
docs:
test:
chore:
perf:
style:
build:
ci:
```

例如：

```text
feat(work): add work detail page

feat(auth): implement admin login

fix(contact): validate email input

docs(architecture): update rendering strategy
```

---

# 53. Codex Engineering Workflow

Codex 不允许跳过架构直接大规模生成代码。

标准流程：

```text
PRD
 ↓
DESIGN
 ↓
ARCHITECTURE
 ↓
DATABASE
 ↓
API
 ↓
Implementation
 ↓
Testing
 ↓
Review
 ↓
Deployment
```

每个阶段完成后才进入下一阶段。

---

# 54. Codex Role Model

Codex 可以根据任务扮演不同角色。

```text
Product Agent
System Architect Agent
UI/UX Agent
Database Agent
API Agent
Vue/Nuxt Frontend Agent
NestJS Backend Agent
QA Agent
Security Agent
DevOps Agent
Code Reviewer Agent
```

不同角色必须遵守：

```text
职责边界
输入文档
输出文档
禁止事项
验收标准
```

---

# 55. Codex Source of Truth

Codex 执行任务时必须优先读取：

```text
AGENTS.md
```

然后根据任务读取：

```text
PRD.md
DESIGN.md
ARCHITECTURE.md
DATABASE.md
API.md
QA.md
DEPLOYMENT.md
```

如果文档之间发生冲突：

```text
Product Requirement
    ↓
Architecture
    ↓
API / Database
    ↓
Implementation
```

同时遵循：

```text
Security
Accessibility
Performance
```

这些跨领域约束不能被业务便利性随意覆盖。

---

# 56. Codex Coding Rules

Codex 修改代码时：

1. 先理解现有结构
2. 不随意重构无关代码
3. 不修改未授权模块
4. 不删除已有功能
5. 不引入不必要依赖
6. 不复制重复逻辑
7. 优先复用现有组件
8. 保持 TypeScript 类型完整
9. 修改后运行相关测试
10. 最后进行代码 Review

---

# 57. Dependency Rules

新增依赖必须回答：

```text
Why?
What problem does it solve?
Is there already an existing solution?
Is maintenance cost acceptable?
Does it affect bundle size?
Does it affect security?
```

禁止：

```text
为了一个小功能引入一个大型依赖
```

---

# 58. Architecture Decision: Nuxt

Eson_web V1 使用：

```text
Nuxt + Vue 3
```

而不是纯：

```text
Vue + Vite SPA
```

原因：

```text
Personal Brand
SEO
SSR
SSG
Content
Open Graph
Performance
```

Nuxt 仍然属于 Vue 技术栈，因此不会改变 Vue 的核心开发方式。

---

# 59. Architecture Decision: NestJS

Backend 使用：

```text
NestJS
```

原因：

```text
TypeScript
Modular Architecture
Dependency Injection
Validation
Guards
Testing
Scalability
```

适合当前项目规模，并为未来扩展保留空间。

---

# 60. Architecture Decision: PostgreSQL

数据库使用：

```text
PostgreSQL
```

原因：

```text
Relational Data
Strong Constraints
Transactions
JSON Support
Mature Ecosystem
Prisma Support
```

Eson_web 的内容、分类、标签、翻译、用户和消息都具有明显关系型结构。

---

# 61. Architecture Decision: Prisma

ORM 使用：

```text
Prisma
```

原因：

```text
Type Safety
Migration
Schema
Developer Experience
NestJS Integration
```

数据库 Schema 必须以：

```text
schema.prisma
```

作为主要定义源。

---

# 62. Architecture Decision: REST API

V1 使用：

```text
REST
```

不引入：

```text
GraphQL
gRPC
```

除非未来出现明确需求。

原因：

```text
简单
稳定
易调试
适合 CMS
适合 Public API
适合 Admin API
```

---

# 63. Architecture Decision: Separate Admin

Admin 与 Public Website 共用：

```text
Nuxt Application
```

但使用独立：

```text
Admin Layout
Admin Pages
Admin Middleware
Admin Components
```

结构：

```text
Public
 └── default.vue

Admin
 └── admin.vue
```

视觉系统可以不同。

Public：

```text
Immersive
Editorial
Interactive
```

Admin：

```text
Clear
Efficient
Dense
Productivity-oriented
```

---

# 64. Future Extensibility

架构必须允许未来增加：

```text
Search
RSS
Newsletter
Analytics
GitHub Integration
GitHub Activity
AI Content Assistant
AI Search
Comments
External Integrations
Advanced WebGL
Multi-author
Multi-language Expansion
```

但 V1 不提前实现这些功能。

原则：

```text
Design for Extension
Do Not Build Everything Now
```

---

# 65. Non-Goals for V1

V1 不强制实现：

```text
Complex CMS Workflow
Multi-tenant System
Multi-user Collaboration
Real-time Collaboration
Comment System
Newsletter System
Complex Analytics
AI Chatbot
Advanced Search Engine
Social Login
Payment System
Microservices
```

这些功能属于未来扩展。

---

# 66. Architecture Quality Requirements

V1 必须满足：

```text
[ ] Frontend / Backend Separation
[ ] TypeScript
[ ] Nuxt
[ ] NestJS
[ ] PostgreSQL
[ ] Prisma
[ ] REST API
[ ] Admin Authentication
[ ] Public / Admin Permission Boundary
[ ] i18n
[ ] SEO
[x] Media System            （Phase 4-F.1 → 4-F.6.2；S3 / MinIO / 图片优化管线仍为 deferred）
[ ] Validation
[ ] Error Handling
[ ] Responsive Design
[ ] Accessibility
[ ] Reduced Motion
[ ] Unit Testing
[ ] E2E Testing
[ ] Docker
[ ] Environment Configuration
[ ] Production Build
```

---

# 67. Architecture Acceptance Criteria

ARCHITECTURE.md 完成后，必须能够回答以下问题：

### Product

```text
系统解决什么问题？
谁使用？
有哪些核心模块？
```

### Frontend

```text
使用什么技术？
页面如何组织？
组件如何组织？
状态如何管理？
```

### Backend

```text
使用什么技术？
模块如何划分？
业务逻辑在哪里？
```

### Database

```text
数据在哪里？
如何访问？
```

### API

```text
前后端如何通信？
Public / Admin 如何区分？
```

### Security

```text
Admin 如何认证？
权限如何控制？
数据如何保护？
```

### SEO

```text
页面如何被搜索引擎发现？
```

### Deployment

```text
如何从本地进入生产环境？
```

### Testing

```text
如何证明系统可以正常工作？
```

### AI Development

```text
Codex 应该按照什么规则工作？
```

如果这些问题都可以被明确回答，则架构设计通过。

---

# 68. Final Architecture

Eson_web V1 最终架构：

```text
                         ESON
                          │
              ┌───────────┴───────────┐
              │                       │
           Public                    Admin
           Website                 （只读内容源）
              │                       │
              └───────────┬───────────┘
                          │
                         Nuxt
                       Vue 3 / TS
                          │
                    SSR / SSG / CSR
                          │
                     REST API
                          │
                        NestJS
                       TypeScript
                          │
             ┌────────────┼────────────┐
             │            │            │
            Auth        Content       Media
             │            │            │
             │     Knowledge Base      │
             │      生成快照（只读）    │
             │            │            │
             └────────────┼────────────┘
                          │
                        Prisma
                          │
                     PostgreSQL
                     （运维数据）
                          │
                    Object Storage
```

> 业务内容来自外部 `ESON-Knowledge-Base` 生成的快照（Public 与 Admin 读取同一版本）；
> PostgreSQL 只保留运维数据（用户、联系消息、媒体元数据、旧内容表的历史行）。

---

# 69. Next Engineering Phase

ARCHITECTURE.md 完成后，禁止直接进入业务编码。

下一阶段必须完成：

```text
DATABASE.md
```

DATABASE.md 将正式定义：

```text
ERD
Tables
Fields
Enums
Relations
Translation Tables
Media
Indexes
Constraints
Soft Delete Strategy
Publish Strategy
Timestamps
Database Naming
Prisma Schema
Migration Strategy
Seed Data
```

完成 DATABASE.md 后，再定义：

```text
API.md
```

然后：

```text
AGENTS.md
```

最后才进入：

```text
Project Initialization
```

---

# 70. Document Status

```text
Document: ARCHITECTURE.md
Version: 1.0
Status: APPROVED
Project: Eson_web
Architecture: Nuxt + NestJS + PostgreSQL
```

本架构作为 V1 的技术 Source of Truth。

如未来修改核心技术栈、数据库架构、认证方案或前后端边界，必须更新本文件，并记录 Architecture Decision。
