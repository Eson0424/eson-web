# Eson_web API Specification

**Project:** Eson_web  
**Version:** 1.0  
**Status:** Approved  
**Last Updated:** 2026-11-16

---

# 1. API Overview

Eson_web 后端采用：

- NestJS
- TypeScript
- Prisma
- PostgreSQL
- REST API
- JWT Authentication
- OpenAPI / Swagger

API Base Path：

```text
/api/v1
```

Production API 示例：

```text
https://<SITE_DOMAIN>/api/v1        （V1 单域名部署：站点 / Admin / API / 媒体同源，Phase 5-F）
https://api.example.com/api/v1      （仅当显式拆分 API 子域时才使用）
```

同源部署下 Caddy 把 `/api/*` 与 `/media/*` 转发到 backend，其余路径交给 Nuxt；
浏览器与服务端（SSR）使用不同的 base：SSR 走 Docker 内网（`NUXT_API_BASE_SERVER`），
详见 docs/ARCHITECTURE.md §44.1。

Local：

```text
http://localhost:3001/api/v1
```

## 1.1 Knowledge Base Content Source

业务内容的唯一事实源是 `ESON-Knowledge-Base/content`。构建时生成两个同版本快照：

- Public 快照：`frontend/app/data/content.generated.ts`
- Admin 快照：`backend/src/content/knowledge-content.generated.ts`

Public 内容 API 只返回 `published + public`，并从后端生成快照（`backend/src/content/knowledge-content.generated.ts`，
与 Public 快照同版本）读取；Public 页面、sitemap 与结构化数据直接读取前端快照 `frontend/app/data/content.generated.ts`：

```text
GET /api/v1/work
GET /api/v1/work/:slug
GET /api/v1/lab
GET /api/v1/lab/:slug
GET /api/v1/writing
GET /api/v1/writing/:slug
GET /api/v1/experience
```

Admin 统一内容源 API 必须同时经过 `JwtAuthGuard + AdminRoleGuard`：

```text
GET /api/v1/admin/knowledge-content/meta
GET /api/v1/admin/knowledge-content/items
GET /api/v1/admin/knowledge-content/items/:kind/:id
```

`meta` 返回 `contentVersion`、`generatedAt`、`sourceCommit`、`sourceDirty`、`schemaVersion` 和真实内容计数。`mode` 当前固定为 `read-only`；Admin 尚未具备安全的 Knowledge Base 写入通道。

> **已下线（决策 D-1）**：旧 `/api/v1/admin/works`、`/labs`、`/writings`、`/experiences` 的全部 CRUD 端点（含 item 路由）
> 已从后端移除，现在返回普通 `404 NOT_FOUND`（没有 410 兼容桩）。原因：Public 内容以 Knowledge Base 生成快照为唯一事实源，
> 旧 PostgreSQL CMS 写入不再有任何读取方。对应后端模块 `modules/admin/{work,lab,writing,experience}`、`modules/admin/shared`
> 与前端旧 Admin 编辑页 / service / composable 一并删除。详见 §10.3–§10.7、§11.1、§12.3、§13.3、§21。
>
> 媒体库（`/admin/media`）不进入 Public 内容：Public 只读取生成快照，闭环需要外部 Knowledge Base 支持媒体引用，尚未实现（§16）。

---

# 2. API Design Principles

API 必须遵循：

1. RESTful resource-oriented design
2. JSON request / response
3. HTTP status codes
4. 统一 Response Envelope
5. 统一 Error Format
6. DTO validation
7. 明确 Public / Admin 权限边界
8. API versioning
9. Pagination
10. Locale support
11. Rate limiting
12. OpenAPI documentation

禁止：

- Controller 直接操作 Prisma
- Controller 编写复杂业务逻辑
- 返回数据库内部结构作为 Public API
- 将 password / passwordHash 返回给前端
- 将内部异常直接暴露给客户端

数据库型调用链（认证、消息、媒体、Admin 参考数据与统计）：

```text
Controller
   ↓
DTO Validation
   ↓
Service
   ↓
Prisma
   ↓
PostgreSQL
```

知识库内容调用链：

```text
Controller
   ↓
DTO Validation
   ↓
KnowledgeContentService
   ↓
Generated snapshot (contentVersion)
```

---

# 3. API Versioning

当前版本：

```text
v1
```

统一：

```text
/api/v1
```

未来出现 Breaking Change 时：

```text
/api/v2
```

V1 内不得随意进行 Breaking Change。

---

# 4. Authentication

使用 JWT。

Admin API 默认要求：

```http
Authorization: Bearer <access_token>
```

凭证传输规则：

```text
Access Token  → 响应体返回，请求时使用 Authorization: Bearer
Refresh Token → 仅通过 HttpOnly Cookie 传输（HttpOnly + Secure + SameSite）
```

禁止将 Refresh Token 存入 localStorage、sessionStorage 或任何可被 JavaScript 读取的位置。

认证接口：

```text
POST /auth/login
POST /auth/logout
POST /auth/refresh
GET  /auth/me
```

---

## 4.1 Login

```http
POST /api/v1/auth/login
```

Request：

```json
{
  "email": "admin@example.com",
  "password": "********"
}
```

Response：

```json
{
  "success": true,
  "data": {
    "accessToken": "jwt-access-token",
    "expiresIn": 900,
    "user": {
      "id": "uuid",
      "email": "admin@example.com",
      "role": "ADMIN",
      "name": "Eson"
    }
  },
  "meta": null
}
```

`expiresIn` 为 Access Token TTL（秒），来自 `JWT_ACCESS_TTL`（默认 900，必须为正整数）。

Refresh Token 通过响应头下发，不进入响应体：

```http
Set-Cookie: refresh_token=<token>; HttpOnly; SameSite=Strict; Path=/api/v1/auth; Max-Age=<JWT_REFRESH_TTL>
```

Cookie 属性（`backend/src/common/utils/cookies.ts`，登录 / 刷新 / 登出完全一致）：

```text
HttpOnly   始终开启
SameSite   Strict
Path       /api/v1/auth（clearRefreshCookie 使用相同 path）
Secure     仅 NODE_ENV=production 时下发（env.isProduction）
Max-Age    JWT_REFRESH_TTL（默认 604800 秒，必须为正整数）
```

`POST /api/v1/auth/refresh` 从 Cookie 读取 Refresh Token：

```text
Cookie 缺失 / 值解码失败（非法百分号编码）→ 按未携带处理，返回 401 INVALID_TOKEN（不产生 500）
验签失败 / payload.type !== 'refresh' / 用户不存在 / isActive=false → 401 INVALID_TOKEN
成功 → 重新签发 access + refresh token，并再次下发 refresh cookie
限流 30 次 / 15 分钟 / IP（@Throttle({ default: { limit: 30, ttl: 900_000 } })），超出返回 429 RATE_LIMITED
```

`POST /api/v1/auth/logout`：

```text
只清除 refresh cookie（clearRefreshCookie，Path=/api/v1/auth），返回 { "loggedOut": true }
```

> **登出限制（决策 D-8）**：未引入 token 撤销（没有 `tokenVersion` / 会话表 / denylist，也没有 Prisma migration）。
> Access Token 是无状态 JWT，登出后仍然有效直到自然过期（默认 900 秒）；只有浏览器侧的 refresh cookie 被清除。

Access Token 校验（`JwtAuthGuard` + `AdminRoleGuard`）：

```text
Authorization: Bearer 缺失 / 验签失败                → 401 UNAUTHORIZED
payload.sub 或 payload.role 缺失或非字符串            → 401 UNAUTHORIZED（不再对缺失 role 的 token 默认授予 ADMIN）
按 payload.sub 查询用户：不存在 / isActive=false /
数据库 role 与 token 内 role 不一致                    → 401 UNAUTHORIZED
AdminRoleGuard：request.user.role !== 'ADMIN'         → 403 FORBIDDEN
```

登录失败：

```http
401 Unauthorized
```

错误码 `INVALID_CREDENTIALS`；用户不存在 / 已停用与密码错误返回相同错误码与文案，并对不存在 / 停用账号
执行一次 dummy `argon2.verify` 以对齐响应耗时（避免时序枚举账号）。

已实现：

- 登录限流 5 次 / 15 分钟 / IP
- 不泄露“用户不存在”还是“密码错误”（含时序对齐）
- 认证事件日志：登录成功 / 登录失败 / 刷新成功 / 刷新失败（只记录 userId 与结果，不记录密码 / token / cookie）

未实现：账号级密码错误次数锁定（当前只有 IP 限流）。

生产配置 fail-fast（`backend/src/config/env.ts`）：

```text
JWT_SECRET === JWT_REFRESH_SECRET → 启动失败（错误只含键名，不含 secret 值）
PORT / JWT_ACCESS_TTL / JWT_REFRESH_TTL 必须为正整数，否则启动失败并给出键名
LOG_LEVEL 必须属于 fatal|error|warn|info|debug|trace|silent，否则启动失败
```

---

# 5. Standard Response

所有成功 API 使用：

```json
{
  "success": true,
  "data": {},
  "meta": null
}
```

List API：

```json
{
  "success": true,
  "data": [],
  "meta": {
    "page": 1,
    "pageSize": 12,
    "total": 36,
    "totalPages": 3
  }
}
```

---

# 6. Standard Error

统一：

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

常见 Error Code：

```text
VALIDATION_ERROR
UNAUTHORIZED
FORBIDDEN
NOT_FOUND
CONFLICT
RATE_LIMITED
INVALID_CREDENTIALS
INVALID_TOKEN
RESOURCE_PUBLISHED
RESOURCE_ARCHIVED
FILE_UPLOAD_ERROR
SERVICE_UNAVAILABLE
INTERNAL_ERROR
```

`SERVICE_UNAVAILABLE` 用于依赖不可用的场景（健康检查数据库不可达），固定 HTTP 503。
媒体存储失败（上传 / 删除）不使用该码，而是 `FILE_UPLOAD_ERROR` + HTTP 503 + `details[].reason`
（`STORAGE_UNAVAILABLE` / `STORAGE_DELETE_FAILED`，见 §16）。

禁止向 Public API 返回：

```text
stack trace
database query
SQL error
password information
internal file path
server secrets
JWT secret
```

---

# 7. HTTP Status Codes

统一使用：

| Status | Meaning |
|---|---|
| 200 | Success |
| 201 | Created |
| 204 | No Content |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 409 | Conflict |
| 413 | Payload Too Large（JSON / urlencoded body 超过 1mb，见 §29） |
| 415 | Unsupported Media Type |
| 422 | Validation Error（媒体上传链路） |
| 429 | Too Many Requests |
| 500 | Internal Server Error |
| 503 | Service Unavailable（依赖不可用，见 §6） |

未显式抛出 `AppError` 的 `HttpException` 由 `AllExceptionsFilter.statusToCode` 映射：

```text
400 / 413 / 415 / 422 → VALIDATION_ERROR
401                    → UNAUTHORIZED
403                    → FORBIDDEN
404                    → NOT_FOUND
409                    → CONFLICT
429                    → RATE_LIMITED
503                    → SERVICE_UNAVAILABLE
其它                    → INTERNAL_ERROR
```

Prisma 错误全局映射（响应不包含 Prisma 原始信息）：

```text
P2002（唯一约束）  → 409 CONFLICT
P2003（外键不存在）→ 409 CONFLICT
P2025（记录不存在）→ 404 NOT_FOUND
其它               → 500 INTERNAL_ERROR
```

---

# 8. Locale

支持：

```text
zh-CN
en-US
```

默认：

```text
zh-CN
```

优先使用 Query：

```text
?locale=zh-CN
```

也支持：

```http
Accept-Language: zh-CN
```

优先级：

```text
Query locale
↓
Accept-Language
↓
zh-CN
```

如果 Public API 请求的语言不存在：

```text
en-US → fallback → zh-CN
```

Admin API 不进行静默 fallback。

Admin 必须明确显示：

```text
Translation Missing
```

---

# 9. Pagination

List API 默认：

```text
page = 1
pageSize = 12
```

最大：

```text
pageSize = 100
```

示例：

```text
GET /work?page=2&pageSize=12
```

统一返回：

```json
{
  "page": 2,
  "pageSize": 12,
  "total": 48,
  "totalPages": 4
}
```

---

# 10. Work API

## Public

```text
GET /work
GET /work/:slug
```

## Admin

> **已下线（决策 D-1）**：以下端点已从后端移除，现在返回普通 `404 NOT_FOUND`（没有 410 兼容桩）。

```text
GET    /api/v1/admin/works
GET    /api/v1/admin/works/:id
POST   /api/v1/admin/works
PATCH  /api/v1/admin/works/:id
DELETE /api/v1/admin/works/:id
```

原因：Public 内容以 Knowledge Base 生成快照为唯一事实源，旧 PostgreSQL CMS 写入不再有任何读取方。
Admin 侧的内容浏览统一使用 `/api/v1/admin/knowledge-content/*`（§1.1），页面入口为 `/admin/content-source`。
后端 `modules/admin/work`、`modules/admin/shared` 与前端 `/admin/work/**` 编辑页、service、composable 均已删除。

仍然存在的 Admin 只读参考数据接口（见 §10.8）：

```text
GET /api/v1/admin/categories
GET /api/v1/admin/tags
GET /api/v1/admin/media
GET /api/v1/admin/stats
```

---

## 10.1 Public Work List

```http
GET /api/v1/work
```

Query：

```text
page
pageSize
locale
featured
category
tag
sort
```

Example：

```text
GET /api/v1/work?locale=zh-CN&featured=true&page=1&pageSize=6
```

Public API 只返回快照中同时满足以下条件的记录（`KnowledgeContentService.isPublic`）：

```text
status === 'published'
visibility === 'public'
```

locale 回退（列表与详情使用同一规则）：

```text
同一 id：目标语言且 public 的记录优先；否则回退 zh-CN 且 public 的记录；两者都不 public → 整条不出现
```

`category` / `tag` 必须是 ASCII slug（DTO `@Matches(^[a-z0-9]+(?:-[a-z0-9]+)*$)`，非法值 → `400 VALIDATION_ERROR`）。
匹配时对快照记录的分类 / 标签（含同一内容的其它语言变体）做 slugify 比对，因此 `?category=platform`
在 `zh-CN`（显示名「平台」）与 `en-US`（显示名 `Platform`）下都能命中。slug 来源见 §14 / §15。

`sort` 白名单：`createdAt | updatedAt | publishedAt | sortOrder`，`order`：`asc | desc`（非法值 → `400 VALIDATION_ERROR`）。

```text
Work / Lab 默认 sort = sortOrder，order = asc
Writing    默认 sort = publishedAt，order = desc
createdAt 排序在快照缺失 createdAt 时回退到 updatedAt
所有排序都带稳定 id tie-break
```

---

## 10.2 Public Work Detail

```http
GET /api/v1/work/:slug
```

Example：

```text
GET /api/v1/work/eson-web
```

返回（`KnowledgeContentService.toPublicDetail('project', …)`，字段全部来自后端生成快照）：

```json
{
  "success": true,
  "data": {
    "id": "eson-web",
    "slug": "eson-web",
    "locale": "zh-CN",
    "localeFallback": false,
    "featured": true,
    "subtitle": "Personal Engineering Website",
    "cover": { "src": "https://...", "alt": "..." },
    "publishedAt": "2026-09-01T00:00:00Z",
    "title": "Eson_web",
    "summary": "...",
    "year": "2026",
    "categories": ["平台"],
    "tags": ["Nuxt"],
    "startDate": "2026-01-01",
    "endDate": null,
    "githubUrl": "...",
    "demoUrl": "...",
    "projectUrl": "...",
    "content": "...",
    "seoTitle": "...",
    "seoDescription": "...",
    "gallery": [],
    "projectStatus": "..."
  },
  "meta": null
}
```

```text
id / slug 来自快照（不是数据库 UUID）
locale 为请求语言；localeFallback 表示实际返回的是 zh-CN 回退记录
categories / tags 为显示名数组（字符串），不是 { id, slug, name } 对象
  Work / Lab 的 tags 取自快照 technologies；Writing 的 categories 会额外并入单值 category
cover 为后端快照对象原样透出（src / alt，可能带 kind / tone / label / caption），快照无 cover 时为 null
content 缺失时为 null；其余可选文本字段缺失时为 undefined（JSON 中不输出）
projectStatus 仅 project / lab 返回
Experience 的 detail 与 summary 完全一致（不追加 content / gallery / seo*）
不存在 / 非 public → 404 NOT_FOUND
```

`gallery` 规则：

```text
仅在 detail（/:slug）返回；list 不返回 gallery 字段
当前实现恒为 []（toPublicDetail 硬编码），不存在 work_media 排序语义
Public 页面不消费该字段：gallery 直接读取前端生成快照（见 §16.7）
```

---

## 10.3 Admin Work List

> **已下线（决策 D-1）**：`GET /api/v1/admin/works` 已从后端移除，现在返回普通 `404 NOT_FOUND`（没有 410 兼容桩）。
> 原实现（分页 / 状态 / 搜索 / 分类 / 标签 / 排序）连同 `modules/admin/work` 一并删除，
> 原因：Public 内容以 Knowledge Base 生成快照为唯一事实源。
> Admin 侧的内容列表请使用 `GET /api/v1/admin/knowledge-content/items`（§1.1）。

---

## 10.4 Admin Work Detail

> **已下线（决策 D-1）**：`GET /api/v1/admin/works/:id` 已从后端移除，现在返回普通 `404 NOT_FOUND`（没有 410 兼容桩）。
> Admin 侧的只读内容详情请使用 `GET /api/v1/admin/knowledge-content/items/:kind/:id`（§1.1）。

---

## 10.5 Admin Work Create

> **已下线（决策 D-1）**：`POST /api/v1/admin/works` 已从后端移除，现在返回普通 `404 NOT_FOUND`（没有 410 兼容桩）。
> Admin 尚未具备安全的 Knowledge Base 写入通道，因此不存在任何内容创建端点（`/api/v1/admin/knowledge-content/*` 为 `read-only`）。

---

## 10.6 Admin Work Update

> **已下线（决策 D-1）**：`PATCH /api/v1/admin/works/:id` 已从后端移除，现在返回普通 `404 NOT_FOUND`（没有 410 兼容桩）。
> 随旧 CRUD 一并移除的还有 `resolveUpdatedPublishedAt` 与翻译数组校验（`@ArrayMinSize(1)` / 重复 locale），
> 这些规则不再适用于任何现有端点。

---

## 10.7 Admin Work Delete

> **已下线（决策 D-1）**：`DELETE /api/v1/admin/works/:id` 已从后端移除，现在返回普通 `404 NOT_FOUND`（没有 410 兼容桩）。
> 内容删除只能通过外部 `ESON-Knowledge-Base` 修改后重新生成快照完成。

---

## 10.8 Admin Reference Data & Statistics

Admin 只读参考数据与 Dashboard 统计。全部要求 `Authorization: Bearer <access token>` + `ADMIN` role
（`JwtAuthGuard + AdminRoleGuard`）。

```http
GET /api/v1/admin/categories
GET /api/v1/admin/tags
GET /api/v1/admin/media
GET /api/v1/admin/stats
```

`GET /api/v1/admin/categories`（`AdminReferenceController` → `AdminReferenceService`）：

```json
{
  "success": true,
  "data": [
    { "id": "uuid", "slug": "frontend", "name": "前端", "translationStatus": { "zh-CN": true, "en-US": false } }
  ],
  "meta": null
}
```

`GET /api/v1/admin/tags`：结构同上。

```text
Prisma 访问已从 Controller 下沉到 AdminReferenceService（Controller 只负责 HTTP 与 guard）
数据源仍是旧 PostgreSQL categories / category_translations、tags / tag_translations 表（不是 Knowledge Base 快照）
name 取 zh-CN，缺失时回退第一条翻译，再回退 slug
translationStatus 标记 zh-CN / en-US 翻译是否存在
categories 按 sortOrder ASC → slug ASC；tags 按 slug ASC
只读：不存在 create / update / delete / detail 端点
```

`GET /api/v1/admin/media`：分页列表，字段与 `meta` 结构见 [16.2 Media List](#162-media-list)。

```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "url": "https://...",
      "filename": "placeholder-1.webp",
      "originalFilename": "placeholder-1.webp",
      "mimeType": "image/webp",
      "size": 12345,
      "width": 1600,
      "height": 900,
      "alt": "",
      "provider": "local",
      "createdAt": "2026-06-21T00:00:00.000Z",
      "updatedAt": "2026-06-21T00:00:00.000Z"
    }
  ],
  "meta": { "page": 1, "pageSize": 100, "total": 1, "totalPages": 1 }
}
```

```text
分页参数 page / pageSize（pageSize 默认 100，最大 100，超出即 VALIDATION_ERROR）
排序固定 createdAt DESC（不提供 sort / order 参数）
上传 / 更新 / 删除见 §16.1 / §16.3 / §16.4
```

`GET /api/v1/admin/stats`（真实计数，不做估算）：

```json
{
  "success": true,
  "data": {
    "works": { "published": 4, "draft": 1, "archived": 1 },
    "labs": { "published": 0, "draft": 0, "archived": 0 },
    "writings": { "published": 0, "draft": 0, "archived": 0 },
    "experiences": { "total": 0 },
    "services": { "published": 0, "draft": 0, "archived": 0 },
    "profile": { "published": 0, "draft": 0, "archived": 0 },
    "technology": 0,
    "messages": { "unread": 0, "total": 0 },
    "media": { "total": 0 }
  },
  "meta": null
}
```

```text
works / labs / writings / services / profile 为 { published, draft, archived } 计数
experiences 为 { total }（Experience 没有状态列）
technology 为数字（technology 记录总数）
内容计数来自 Knowledge Base 快照的 zh-CN 记录（project / lab / writing / service / profile / technology / experience）
messages / media 计数来自 PostgreSQL
```

Errors：`401 UNAUTHORIZED`、`403 FORBIDDEN`、`500 INTERNAL_ERROR`。

---

# 11. Lab API

## Public

```text
GET /lab
GET /lab/:slug
```

## Admin

> **已下线（决策 D-1）**：以下端点已从后端移除，现在返回普通 `404 NOT_FOUND`（没有 410 兼容桩）。

```text
GET    /api/v1/admin/labs
GET    /api/v1/admin/labs/:id
POST   /api/v1/admin/labs
PATCH  /api/v1/admin/labs/:id
DELETE /api/v1/admin/labs/:id
```

原因同 §10：Public 内容以 Knowledge Base 生成快照为唯一事实源；后端 `modules/admin/lab` 与前端 `/admin/lab/**` 已删除。
Admin 侧只读参考数据接口（categories / tags / media）见 §10.8。

Public Lab 同样只返回快照中 `status === 'published'` 且 `visibility === 'public'` 的记录（回退规则见 §10.1）。

Public Lab detail（`GET /lab/:slug`）与 Work 一致，额外返回 `gallery`（当前恒为 `[]`，见 §16.7）；
Lab list 不返回 gallery。

支持：

```text
locale
featured
category
tag
page
pageSize
sort
```

Lab 与 Work 的核心区别：

```text
Work
→ 完成型项目
→ 强调结果 / 产品 / 工程

Lab
→ 实验 / 原型 / 技术探索
→ 强调过程 / 技术 / 可能性
```

---

## 11.1 Admin Lab API

> **已下线（决策 D-1）**：`/api/v1/admin/labs` 的全部 CRUD 端点（list / detail / create / update / delete）
> 已从后端移除，现在返回普通 `404 NOT_FOUND`（没有 410 兼容桩）。
> 后端 `modules/admin/lab`、`modules/admin/shared`（含 `content-write.ts`、`create-content.dto.ts`）
> 与前端 `/admin/lab/**` 编辑页、service、composable 均已删除。
> Admin 侧的只读内容浏览请使用 `/api/v1/admin/knowledge-content/*`（§1.1）。

---

# 12. Writing API

## Public

```text
GET /writing
GET /writing/:slug
```

## Admin

> **已下线（决策 D-1）**：以下端点已从后端移除，现在返回普通 `404 NOT_FOUND`（没有 410 兼容桩）。

```text
GET    /api/v1/admin/writings
GET    /api/v1/admin/writings/:id
POST   /api/v1/admin/writings
PATCH  /api/v1/admin/writings/:id
DELETE /api/v1/admin/writings/:id
```

原因同 §10：Public 内容以 Knowledge Base 生成快照为唯一事实源；后端 `modules/admin/writing` 与前端 `/admin/writing/**` 已删除。
Admin 侧只读参考数据接口（categories / tags / media）见 §10.8。

---

## 12.1 Writing List

```http
GET /api/v1/writing
```

Query：

```text
page
pageSize
locale
category
tag
featured
sort
```

支持（`sort` 白名单 + `order`，非法值 → `400 VALIDATION_ERROR`）：

```text
publishedAt DESC / ASC
createdAt   DESC / ASC
updatedAt   DESC / ASC
sortOrder   DESC / ASC
```

默认：

```text
publishedAt DESC
```

可见性、locale 回退、category / tag slug 过滤规则与 §10.1 完全一致。

---

## 12.2 Writing Detail

```http
GET /api/v1/writing/:slug
```

返回（`KnowledgeContentService.toPublicDetail('writing', …)`，字段全部来自后端生成快照）：

```json
{
  "success": true,
  "data": {
    "id": "building-ai-agent",
    "slug": "building-ai-agent",
    "locale": "zh-CN",
    "localeFallback": false,
    "featured": false,
    "subtitle": "...",
    "cover": { "src": "https://...", "alt": "..." },
    "publishedAt": "2026-09-01T00:00:00Z",
    "title": "Building AI Agents",
    "excerpt": "...",
    "readingTime": 8,
    "author": null,
    "categories": ["工程"],
    "tags": ["Agent"],
    "content": "...",
    "seoTitle": "...",
    "seoDescription": "...",
    "gallery": []
  },
  "meta": null
}
```

```text
id / slug 来自快照（不是数据库 UUID）
author 恒为 null（快照没有作者字段）
readingTime 由后端按 content 估算
categories / tags 为显示名数组（字符串）
cover 为快照对象原样透出，缺失时为 null
content 缺失时为 null；其余可选文本字段缺失时为 undefined（JSON 中不输出）
gallery 恒为 []（见 §16.7）；不存在 / 非 public → 404 NOT_FOUND
```

---

## 12.3 Admin Writing API

> **已下线（决策 D-1）**：`/api/v1/admin/writings` 的全部 CRUD 端点（list / detail / create / update / delete）
> 已从后端移除，现在返回普通 `404 NOT_FOUND`（没有 410 兼容桩）。
> 后端 `modules/admin/writing`、`modules/admin/shared` 与前端 `/admin/writing/**` 编辑页、service、composable 均已删除。
> Admin 的文章浏览与状态读取使用 `/api/v1/admin/knowledge-content/*`（§1.1），页面入口为 `/admin/content-source`。
>
> Public Writing 的 Markdown 内容按原样来自生成快照，由前端按 Markdown 语义渲染
> （`#` / `##` / `###` 标题、`-` 列表、``` 代码块、`**加粗**` / `*斜体*` / `` `行内代码` ``）。

---

# 13. Experience API

## Public

```text
GET /experience
```

## Admin

> **已下线（决策 D-1）**：以下端点已从后端移除，现在返回普通 `404 NOT_FOUND`（没有 410 兼容桩）。

```text
GET    /api/v1/admin/experiences
GET    /api/v1/admin/experiences/:id
POST   /api/v1/admin/experiences
PATCH  /api/v1/admin/experiences/:id
DELETE /api/v1/admin/experiences/:id
```

原因同 §10：Public 内容以 Knowledge Base 生成快照为唯一事实源；后端 `modules/admin/experience` 与前端 `/admin/experience/**` 已删除。

Public 排序（`ExperienceQueryDto` 不接受 `sort` / `order`，由 Controller 固定为 `sortOrder ASC` + 稳定 `id` tie-break）：

```text
sortOrder ASC
id ASC（tie-break）
```

---

## 13.1 Experience 数据模型与字段事实来源

> 下列 PostgreSQL 模型说明保留用于数据库参考（DATABASE §20–22）。Public API 与 Public 页面已不再读取这些表，
> 改由 Knowledge Base 生成快照提供（§1.1）；`experiences` / `experience_translations` 表当前没有写入方。

Experience 与 Work / Lab / Writing 的模型差异必须在实现前明确（DATABASE §20–22）：

```text
experiences            → id, company?, role?, employment_type?, location?,
                         start_date?, end_date?, is_current, sort_order, created_at, updated_at
experience_translations → id, experience_id, locale, company_name?, role_name (NOT NULL),
                         summary?, content?, created_at, updated_at
```

```text
没有 slug
没有 status / featured / published_at
没有 cover / media / categories / tags（不存在 experience_* 关系表）
翻译层没有 seo_title / seo_description
```

字段事实来源：

```text
role / company 只存在于 experience_translations（role_name / company_name）
experiences.company / experiences.role 在本阶段保持 NULL，不由 Admin 写入
```

---

## 13.2 Public Experience 可见性

Public Experience 与其它内容类型使用**同一套快照可见性规则**（`KnowledgeContentService.isPublic`）：

```text
status === 'published' 且 visibility === 'public'
同一 id：目标语言且 public 优先，否则回退 zh-CN 且 public；两者都不 public → 整条不出现
```

```text
快照中的 experience 记录带有 status / visibility 字段，因此不再存在「所有 Experience 都可读」的例外
Public Experience 列表项字段：id / role / company / employmentType / location / startDate / endDate /
                            isCurrent / summary / content(null) / locale / localeFallback
```

---

## 13.3 Admin Experience API

> **已下线（决策 D-1）**：`/api/v1/admin/experiences` 的全部 CRUD 端点（list / detail / create / update / delete）
> 已从后端移除，现在返回普通 `404 NOT_FOUND`（没有 410 兼容桩）。
> 后端 `modules/admin/experience`（含 `DUPLICATE_LOCALE` / `CURRENT_WITH_END_DATE` / `INVALID_DATE_RANGE` 校验）
> 与前端 `/admin/experience/**` 编辑页、service、composable 均已删除，这些校验规则不再适用于任何现有端点。
> Admin 侧的只读内容浏览请使用 `/api/v1/admin/knowledge-content/*`（§1.1）。

---

# 14. Category API

## Public

```http
GET /api/v1/categories
```

Query：`locale`（`zh-CN | en-US`，默认 `zh-CN`），也支持 `Accept-Language`（优先级见 §8）。

数据源：Knowledge Base 生成快照（`KnowledgeContentService.publicCategories`，由 `TaxonomyService` 代理），
**不再查询旧 PostgreSQL taxonomy 表**；返回的 slug 可直接用于 §10.1 / §11 / §12.1 的 `?category=` 过滤。

Response：

```json
{
  "success": true,
  "data": [
    { "id": "platform", "slug": "platform", "name": "平台", "locale": "zh-CN", "localeFallback": false }
  ],
  "meta": null
}
```

```text
id 与 slug 相同（快照派生，没有数据库 UUID）
只覆盖 project / lab / writing 三类 public 内容实际用到的分类
slug 由同一内容的跨语言标签派生（优先取 ASCII 变体），因此 zh-CN 与 en-US 返回相同 slug
按 slug 升序
```

## Admin

```http
GET /api/v1/admin/categories
```

只读（`AdminReferenceController` → `AdminReferenceService`，JWT + ADMIN），响应结构见 §10.8。
数据仍来自旧 PostgreSQL `categories` / `category_translations` 表，与 Public 快照不同源。

**不存在** `POST` / `PATCH` / `DELETE` / `GET /admin/categories/:id` 端点（从未实现）。

Category 支持：

```text
zh-CN
en-US
```

---

# 15. Tag API

## Public

```http
GET /api/v1/tags
```

Query 与数据源规则同 §14（`KnowledgeContentService.publicTags`，覆盖 `tags` 与 `technologies` 字段），
返回的 slug 可直接用于 `?tag=` 过滤。

Response 结构同 §14（`id` / `slug` / `name` / `locale` / `localeFallback`，按 slug 升序）。

## Admin

```http
GET /api/v1/admin/tags
```

只读（`AdminReferenceController` → `AdminReferenceService`，JWT + ADMIN），响应结构见 §10.8。
数据仍来自旧 PostgreSQL `tags` / `tag_translations` 表，与 Public 快照不同源。

**不存在** `POST` / `PATCH` / `DELETE` / `GET /admin/tags/:id` 端点（从未实现）。

Tag slug 必须唯一。

---

# 16. Media API

Media 存储通过 **StorageService** 抽象：

```text
StorageDriver
├── LocalStorageDriver          当前实现（本地文件系统，bucket 根默认 <backend>/.data）
├── UnconfiguredStorageDriver   fail-fast（对象存储未配置 / 驱动名非法）
└── S3StorageDriver             DEFERRED / NOT IMPLEMENTED
```

> `STORAGE_DRIVER=s3` 当前会直接失败（fail-fast），不会伪造上传成功。
> 本地媒体通过后端只读静态路由 `/media/<object-key>` 提供，object key 形如
> `media/<yyyy>/<mm>/<uuid>.<ext>`（详见 docs/ARCHITECTURE.md §28）。

PostgreSQL 保存：

```text
storage_key
url
filename
original_filename
mime_type
size
width
height
alt
metadata
```

> `storage_key` 只存在于数据库与存储层，**不通过任何 API 返回**。
> 私有存储路径、bucket 配置、凭证同样不会出现在响应中。
>
> 生产环境（Phase 5-E）：`MEDIA_PUBLIC_BASE_URL` 由部署环境注入，缺失时 backend 拒绝启动
> （不会退化成 `http://localhost:<API_PORT>`）。`url` 始终是
> `<MEDIA_PUBLIC_BASE_URL>/media/<yyyy>/<mm>/<uuid>.<ext>`，绝不出现磁盘路径
> （`/srv/eson-media/...`）或 `file://`。详见 docs/ARCHITECTURE.md §28.3。

> **媒体库不进入 Public 内容（R-20）**：`/admin/media` 的上传、媒体库与 MediaPicker **不会改变任何 Public 页面**。
> Public 内容只来自外部 `ESON-Knowledge-Base` 生成的快照（`frontend/app/data/content.generated.ts`），
> 该快照不消费媒体库记录（`gallery` 当前恒为空，封面由生成流程写入）。
> 闭环需要 Knowledge Base 支持媒体引用，**尚未实现**；媒体 API 目前只服务 Admin 侧。

---

## 16.1 Upload

```http
POST /api/v1/admin/media
```

使用：

```text
multipart/form-data
```

字段：

```text
file
alt（可选）
```

允许的图片类型：

```text
image/jpeg
image/png
image/webp
image/avif
```

**SVG 不在白名单内，会被拒绝**（`MIME_NOT_ALLOWED`）。

V1 限制：

```text
单文件 ≤ 10MB
像素上限 ≤ 40MP（40,000,000）
```

服务端按顺序执行（**IMPLEMENTED**）：

```text
1. 文件存在
2. 文件大小（≤10MB）
3. 声明的 MIME 必须在白名单内
4. 文件扩展名必须在白名单内
5. magic bytes（真实文件签名：PNG / JPEG / RIFF-WEBP / ISO-BMFF ftyp=avif|avis）
6. MIME 与签名一致、扩展名与签名一致
7. 图片尺寸可解析，且像素数 ≤ 40MP
```

禁止直接信任客户端 MIME。

写入顺序（重要）：

```text
storage.put() 成功 → 才创建数据库记录
storage.put() 失败 → 不写数据库
数据库创建失败    → 补偿删除已写入的对象（补偿失败仅记录结构化日志，不外泄细节）
```

失败响应使用统一错误封装，稳定 reason（`details[0].reason`）包括：

```text
FILE_MISSING / FILE_EMPTY / FILE_TOO_LARGE
MIME_NOT_ALLOWED / EXTENSION_NOT_ALLOWED
SIGNATURE_MISMATCH / MIME_MISMATCH / EXTENSION_MISMATCH
IMAGE_TOO_LARGE / DIMENSIONS_UNREADABLE / MALFORMED_UPLOAD
STORAGE_UNAVAILABLE / STORAGE_WRITE_FAILED
DATABASE_ERROR
```

上传链路错误统一使用 `FILE_UPLOAD_ERROR` 错误码（HTTP 状态按原因区分）。

认证 / 授权：`JwtAuthGuard + AdminRoleGuard`（`/api/v1/admin/*`）。

---

## 16.2 Media List

```http
GET /api/v1/admin/media
```

支持：

```text
page
pageSize
```

```text
默认 pageSize = 100
最大 pageSize = 100（超出即校验失败）
排序固定为 createdAt DESC（不提供 sort / order 参数）
```

> **不支持** `mimeType`、`search`、`status`、`featured`、`sort`、`order` 等参数。
> 后端使用 `ValidationPipe({ whitelist, forbidNonWhitelisted })`，未知参数不是被忽略，而是直接返回 `VALIDATION_ERROR`。

响应：`data` 为媒体数组，`meta` 为分页信息：

```json
{
  "success": true,
  "data": [],
  "meta": { "page": 1, "pageSize": 100, "total": 0, "totalPages": 0 }
}
```

管理端视图字段：

```text
id
url
filename
originalFilename
mimeType
size
width
height
alt
provider        （仅驱动名，例如 local）
createdAt
updatedAt
```

明确不返回：`storageKey`、文件系统路径、bucket 配置、凭证。

---

## 16.3 Media Update（alt）

```http
PATCH /api/v1/admin/media/:id
```

请求体：

```json
{ "alt": "..." }
```

- **只有 `alt` 可以修改**（schema 中唯一可编辑的元数据）
- 传入 `null` 或空字符串表示清空 alt
- 传入其它字段会因 `forbidNonWhitelisted` 被拒绝
- 响应返回更新后的管理端视图（结构同 §16.2 的字段列表）

---

## 16.4 Media Delete

```http
DELETE /api/v1/admin/media/:id
```

删除前进行引用检查（cover + gallery 全部关系）：

```text
references:
  worksCover
  labsCover
  writingsCover
  workMedia
  labMedia
  writingMedia
  total
```

如果 Media 仍被引用：

```http
409 Conflict
```

```json
{
  "success": false,
  "data": null,
  "error": {
    "code": "CONFLICT",
    "message": "Media is in use",
    "details": [{ "reason": "MEDIA_IN_USE", "references": { "...": 0, "total": 1 } }]
  },
  "meta": null
}
```

不得直接删除，也不会自动解除引用关系。

删除顺序（**不是** storage + database 的跨系统事务）：

```text
1. 先删除存储对象
2. 成功后再删除数据库记录
3. 存储删除失败 → 503（reason: STORAGE_DELETE_FAILED），数据库记录保留
```

成功响应：`{ "id": "<uuid>", "deleted": true }`。

---

## 16.5 端点边界（明确声明）

```text
不存在 GET /api/v1/admin/media/:id
不存在 Public Media API（例如 GET /api/v1/media/* 或 /api/v1/public/media）
Public 页面不调用任何媒体 API：封面与 gallery 直接读取生成快照（见 §16.6 / §16.7）
后端 Public 内容详情会返回 cover（后端快照对象原样透出）与 gallery（当前恒为 []）
storageKey 与私有存储路径不出现在任何响应中
```

---

## 16.6 Public Cover

Public 站点的 Work / Lab / Writing **详情页已渲染封面**，封面同时是 `og:image` / `twitter:image` 的来源
（三类详情页共用 `frontend/app/composables/useCoverMeta.ts`）：

```text
Work    detail ✅
Lab     detail ✅
Writing detail ✅
```

数据来源：Public 页面读取生成快照 `frontend/app/data/content.generated.ts` 中的 `cover`
（`MediaRef`：`{ src, alt, width?, height? }`），**不是**后端 API 的 `{ url, ... }` 视图模型；
后端 Public API 的 `cover` 字段是后端快照对象的原样透出（可能带 `kind` / `tone` / `label` / `caption`）。

渲染与 meta：

```text
前端不使用 storageKey / media id 拼接 URL
alt 回退顺序：cover.alt → 内容标题 → 空字符串（装饰性）
详情页 hero：<img :src :alt loading="eager" fetchpriority="high">；无 cover 时不渲染 img
  Work / Lab 在「无 cover 且 gallery 为空」时额外渲染一个 role="img" 的占位区块（i18n common.imageUnavailable）
列表页与卡片当前不渲染 cover
og:image / twitter:image 及其 :alt 使用与 app.vue 默认图相同的 key：
  有 cover → 覆盖站点默认图与默认 alt
  无 cover → 不输出条目，回退到站点默认图（每页只有一个 og:image）
JSON-LD image 使用同一个 cover URL（Work / Lab createCreativeWorkSchema、Writing Article）；无 cover 时不输出 image
```

URL 解析（`frontend/app/utils/cover.ts` 的 `resolveMediaUrl(url, apiBase)`）：

```text
相对路径 /media/...                          → 按当前 API origin 解析为绝对地址
绝对地址且 pathname 以 /media/ 开头          → 按当前 API origin 重新解析（按路径判定、与 host 无关；
                                                生成快照硬编码了生产绝对地址 https://esonji.cn/media/...）
其它路径的绝对地址（外链图床等）              → 原样返回
```

---

## 16.7 Public Gallery

范围：

```text
Work   ✅（渲染已实现）
Lab    ✅（渲染已实现）
Writing ✖（不实现，不存在 Writing Gallery）
```

数据来源：Public 页面读取生成快照中的 `gallery`（不是内容详情 API）；后端 Public 内容详情的 `gallery`
字段当前**恒为 `[]`**（`KnowledgeContentService.toPublicDetail` 硬编码）。生成快照的 `gallery` 同样恒为空数组，
因此当前没有任何 Public 页面会渲染 gallery 图片；媒体库上传不会填充它（见 §16 的 R-20 说明）。

```json
{
  "gallery": [
    {
      "id": "media-uuid",
      "caption": "...",
      "media": { "src": "https://...", "alt": "...", "width": 1600, "height": 900 }
    }
  ]
}
```

```text
顺序     = 快照顺序（frontend 不再排序 / 反转 / 去重）
空 gallery = []
cover 可以同时出现在 gallery 中
```

渲染（**IMPLEMENTED**，仅在快照提供 gallery 条目时生效）：

```text
布局：mobile 1 列 / md 2 列
图片：<img :src :alt loading="lazy">
caption 使用条目 caption
alt 回退：media.alt → caption
静态展示：无 lightbox / zoom / fullscreen / 键盘图片导航 / 手势导航
不进入 structured data（不扩展 JSON-LD）
```

图片资源：

```text
当前直接使用原始上传文件
无 srcset、无响应式图源生成、无压缩 / 转码、无 CDN（均为 DEFERRED）
```

---

## 16.8 Rate Limiting

当前实际限流（**IMPLEMENTED**）：

```text
全局默认      100 requests / 60s（所有端点）
POST /contact  5 / hour
POST /auth/login  5 / 15 minutes
POST /auth/refresh  30 / 15 minutes
```

媒体相关：

```text
Dedicated media upload rate limit — PLANNED / DEFERRED（目标值见 §27）
```

> 当前**不存在** upload 专用限流；媒体上传仅受全局 100 requests / 60s 约束。
> 该专项限流未实现，属后续阶段工作，不得视为已实现。

---

# 17. Contact API

Public：

```http
POST /api/v1/contact
```

Request：

```json
{
  "name": "John",
  "email": "john@example.com",
  "subject": "Project Collaboration",
  "message": "Hello..."
}
```

Validation：

```text
name      1–100 chars
email     valid email
subject   1–200 chars
message   1–5000 chars
```

必须启用：

```text
Rate Limiting
Spam Protection
Input Validation
IP Hashing
```

不要保存原始 IP。

数据库保存：

```text
ip_hash
```

```text
ip_hash 盐值来自环境变量 CONTACT_IP_SALT（生产缺失或仍为开发占位值时启动即失败，非生产默认 dev-only-ip-salt）
不保存原始 IP，也不保存 User-Agent（contact.service.ts 不再写入 user_agent；Prisma 列保留但不再被写入）
响应只返回 receipt：{ id, status, createdAt }
```

---

# 18. Contact Message Admin API

```text
GET   /admin/messages
GET   /admin/messages/:id
PATCH /admin/messages/:id
```

支持状态：

```text
UNREAD
READ
ARCHIVED
```

Query：

```text
status
page
pageSize
sort
```

默认：

```text
UNREAD first
createdAt DESC
```

---

# 19. Site Settings API

Public：

```text
GET /settings/public
```

Admin：

```text
GET   /admin/settings      （未实现）
PATCH /admin/settings      （未实现）
```

> 后端只实现了 `SettingsController` 的 `GET /api/v1/settings/public`；不存在任何 Admin settings 端点
> （请求 `/api/v1/admin/settings` 会落到 `404 NOT_FOUND`）。

Public 只能读取允许公开的 settings。

例如：

```text
site.title
site.description
site.email
site.social.github
site.social.linkedin
site.available
site.defaultLocale
```

敏感配置绝不能通过 Public API 返回。

---

# 20. Auth Me

```http
GET /api/v1/auth/me
```

Response：

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "admin@example.com",
    "role": "ADMIN",
    "name": "Eson"
  },
  "meta": null
}
```

`GET /api/v1/auth/me` 由 `JwtAuthGuard` 保护（`Authorization: Bearer`）；用户不存在或已停用 → `401 INVALID_TOKEN`。

---

# 21. Work Create DTO

> **已下线（决策 D-1）**：`POST /api/v1/admin/works` 及其 DTO（`CreateWorkDto` / `WorkTranslationDto`）已从后端移除，
> 现在返回普通 `404 NOT_FOUND`（没有 410 兼容桩）。Admin 侧不存在任何内容写入端点，
> 内容只能通过外部 `ESON-Knowledge-Base` 修改后重新生成快照（§1.1）。详见 §10.5。

---

# 22. Content Status

> 状态由 Knowledge Base 生成快照提供（快照字段为小写 `draft` / `published` / `archived`，另有 `visibility`：
> `public` / `internal` / `restricted`）。Admin 侧没有任何内容写入端点，因此下面的生命周期描述的是
> PostgreSQL `ContentStatus` 枚举（历史 CMS 遗留），当前没有写入方。

统一：

```text
DRAFT
PUBLISHED
ARCHIVED
```

生命周期：

```text
DRAFT
  ↓
PUBLISHED
  ↓
ARCHIVED
```

允许：

```text
DRAFT → PUBLISHED
PUBLISHED → DRAFT
PUBLISHED → ARCHIVED
ARCHIVED → DRAFT
```

发布时必须：

```text
publishedAt = current UTC time
```

重新发布时更新：

```text
publishedAt
```

Public API 永远不能返回：

```text
DRAFT
ARCHIVED
```

---

# 23. Sorting

所有排序字段必须由后端白名单控制。

允许（`SORT_FIELDS`，Public 内容列表 DTO 通过 `@IsIn` 强制）：

```text
createdAt
updatedAt
publishedAt
sortOrder
```

方向白名单（`SORT_ORDERS`）：`asc` / `desc`。

禁止客户端传入任意 SQL 字段。

例如：

```text
?sort=publishedAt
?order=desc
```

实现（`KnowledgeContentService.publicList`）：

```text
非白名单 sort / order → 400 VALIDATION_ERROR（DTO 层拦截，不是静默回退）
Work / Lab 默认 sortOrder ASC；Writing 默认 publishedAt DESC
sortOrder 对应快照的 order 字段
createdAt 缺失时回退 updatedAt
所有排序都带稳定 id tie-break，保证分页结果可复现
Experience 列表不接受 sort / order，固定 sortOrder ASC + id tie-break（§13）
```

---

# 24. Filtering

Category（ASCII slug，非法值 → `400 VALIDATION_ERROR`）：

```text
?category=ai
```

Tag（ASCII slug，非法值 → `400 VALIDATION_ERROR`）：

```text
?tag=vue
```

Featured：

```text
?featured=true
```

分类 / 标签过滤实现（`KnowledgeContentService.publicList`）：

```text
对 query 值做 slugify 后与记录的分类 / 标签 slug 集合比对
slug 集合来自该内容所有语言变体的标签（优先取 ASCII 变体），因此 zh-CN 显示名也能用 ASCII slug 命中
可用 slug 由 GET /api/v1/categories 与 GET /api/v1/tags 返回（同一快照派生，见 §14 / §15）
```

Status：

```text
?status=PUBLISHED
```

注意：

Public 内容 DTO（`ContentQueryDto`）没有 `status` 字段；全局 `ValidationPipe` 启用 `forbidNonWhitelisted`，
因此客户端传入 `?status=DRAFT` 会被直接拒绝：

```text
400 VALIDATION_ERROR
```

Public API 的状态过滤由服务器强制限制（只返回 `status === 'published'` 且 `visibility === 'public'` 的记录）。

---

# 25. Search

V1 不实现复杂全文搜索。

允许基础：

```text
?search=vue
```

只在 Admin API 中使用。

V1 不建立独立 Search Engine。

未来可以增加：

```text
SearchIndex
```

---

# 26. Authentication & Authorization

Role：

```text
ADMIN
```

V1 不实现复杂 RBAC。

未来可扩展：

```text
ADMIN
EDITOR
AUTHOR
```

权限：

```text
Public
→ Public endpoints

Admin
→ /admin/*
```

Admin Guard：

```text
JwtAuthGuard
+
RolesGuard
```

---

# 27. Rate Limiting

已实现的限流（`@nestjs/throttler`，按 IP；`app.set('trust proxy', 1)` 只信任 1 跳反向代理）：

```text
全局默认              100 requests / 60s（所有端点）
POST /auth/login      5 / 15 minutes
POST /auth/refresh    30 / 15 minutes
POST /contact         5 / hour
```

超出阈值返回 `429 RATE_LIMITED`（统一错误 envelope）。

Media：

```text
30 uploads / hour / authenticated user — PLANNED / DEFERRED（当前媒体上传只受全局 100/min 约束，见 §16.8）
```

实际生产参数可以根据部署环境调整。

---

# 28. Idempotency

普通 GET：

```text
naturally idempotent
```

Contact：

V1 可以通过：

```text
Idempotency-Key
```

降低重复提交风险。

Admin Create API：

V1 默认不要求。

未来如果需要批量导入或自动化操作，再加入 Idempotency-Key。

---

# 29. Validation

所有 Request DTO 必须进行服务器端验证。

推荐：

```text
class-validator
class-transformer
```

必须验证：

```text
string length
email
URL
UUID
enum
date
locale
pagination
slug
```

全局 `ValidationPipe`：`whitelist: true`、`forbidNonWhitelisted: true`、`transform: true`。
未知字段不会被忽略，而是直接返回 `400 VALIDATION_ERROR`。

请求体上限（`backend/src/main.ts`）：

```text
app.useBodyParser('json', { limit: '1mb' })
app.useBodyParser('urlencoded', { extended: true, limit: '1mb' })
```

超过上限返回 `413 Payload Too Large`，错误码 `VALIDATION_ERROR`（§7）。
媒体上传走 `multipart/form-data`，不受该 JSON 上限约束（单文件 ≤ 10MB，见 §16.1）。
内容字段 `content` 没有 `MaxLength` 约束（避免拒绝已发布的长文）。

禁止依赖前端验证作为唯一安全机制。

---

# 30. Slug Rules

Slug：

```text
lowercase
URL-safe
ASCII preferred
```

例如：

```text
eson-web
ai-agent-lab
building-ai-agent
```

禁止：

```text
spaces
特殊控制字符
SQL fragments
```

同一资源类型内必须唯一：

```text
Work.slug UNIQUE
Lab.slug UNIQUE
Writing.slug UNIQUE
```

---

# 31. SEO API Considerations

Public Detail API 必须提供：

```text
title
description
seoTitle
seoDescription
canonical
publishedAt
```

Nuxt 根据这些字段生成：

```text
<title>
<meta name="description">
<link rel="canonical">
Open Graph
Twitter/X Card
```

API 不直接生成 HTML。

---

# 32. OpenAPI / Swagger

NestJS 必须生成 OpenAPI。

Development：

```text
/api/docs
```

示例：

```text
http://localhost:3001/api/docs
```

必须标注：

- endpoint
- method
- authentication
- request DTO
- response DTO
- error response
- query parameters
- path parameters

Swagger 必须与实际 API 保持同步。

---

# 33. API Module Structure

Backend：

```text
backend/src/

├── common/
│   ├── constants/
│   ├── dto/
│   ├── errors/
│   ├── filters/
│   ├── interceptors/
│   ├── logging/
│   ├── types/
│   └── utils/
│
├── config/
│
├── content/                （Knowledge Base 生成快照 + 确定性 UUID）
│
├── health/
│
├── modules/
│   ├── admin/              （stats + 只读 reference + contact messages）
│   ├── auth/
│   ├── contact/
│   ├── experience/
│   ├── knowledge-content/  （Public 内容 + Admin 只读内容源）
│   ├── lab/
│   ├── media/
│   ├── settings/
│   ├── taxonomy/           （Public categories / tags，代理 KnowledgeContentService）
│   ├── users/
│   ├── work/
│   └── writing/
│
└── prisma/
```

> 旧 `modules/admin/{work,lab,writing,experience}`、`modules/admin/shared` 与各内容模块的 `*.service.ts`
> 已随决策 D-1 删除；`work` / `lab` / `writing` / `experience` 模块现在只有薄 Controller，直接委托 `KnowledgeContentService`。
> 不存在独立的 `categories` / `tags` 模块（Public 走 `taxonomy`，Admin 走 `admin`）。

每个 Module 推荐：

```text
module.ts
controller.ts
service.ts
dto/
entities/
```

---

# 34. Controller Responsibility

Controller 只负责：

```text
receive request
↓
validate DTO
↓
call service
↓
return response
```

Controller 不负责：

```text
Prisma queries
business logic
complex transformations
authorization rules
file storage logic
```

---

# 35. Service Responsibility

Service 负责：

```text
business logic
database operations
transaction
authorization-related business rules
data transformation
publish workflow
```

例如：

```text
KnowledgeContentService.publicList() / publicFind() / listAdmin() / getAdminItem()
KnowledgeContentService.publicCategories() / publicTags() / getDashboardCounts()
MediaService.upload() / listForAdmin() / updateMetadata() / remove()
AuthService.login() / refresh() / me()
AdminReferenceService.listCategories() / listTags()
AdminContactService.list() / findById() / updateStatus()
```

---

# 36. Repository / Prisma

V1 不强制建立复杂 Repository Pattern。

默认：

```text
Service → PrismaService
```

当数据访问复杂度增加时，再抽象 Repository。

原则：

```text
Do not abstract prematurely.
```

---

# 37. API Security

必须考虑：

```text
JWT security
password hashing
rate limiting
input validation
XSS
SQL injection
CSRF where applicable
file upload abuse
brute-force protection
authorization bypass
mass assignment
```

Admin API 必须禁止：

```text
anonymous access
```

---

# 38. Mass Assignment Protection

客户端只能修改 DTO 明确允许的字段。

禁止：

```json
{
  "role": "ADMIN"
}
```

通过普通 User Update API 修改权限。

敏感字段必须由专用业务逻辑处理。

---

# 39. Public API Data Policy

Public API 返回的数据必须经过 DTO transformation。

数据库：

```text
User
Media
ContactMessage
SiteSetting
```

不能直接：

```text
return prisma.xxx.findMany()
```

必须：

```text
Database Model
↓
Service
↓
Response DTO
↓
Public API
```

---

# 40. API Caching

V1：

Public GET API 可以使用：

```text
HTTP Cache-Control
```

尤其：

```text
GET /work
GET /work/:slug
GET /lab
GET /lab/:slug
GET /writing
GET /writing/:slug
GET /experience
```

Admin API 默认：

```text
no-cache
```

未来可以增加：

```text
Redis
CDN
ISR
```

但 V1 不强制引入 Redis。

---

# 41. API Logging

已接入 `pino`（`backend/src/common/logging/pino-logger.service.ts`，通过 `app.useLogger(...)` 替换 Nest 默认 Logger）：

```text
输出：结构化 JSON；level 输出为可读标签（fatal / error / warn / info / debug / trace）
base 字段：service = "eson-web-backend"
级别：由 LOG_LEVEL 控制（生产默认 info，开发默认 debug；非法值启动即失败）
```

请求日志（`backend/src/main.ts` 的 request-log 中间件，`response.on('finish')` 时输出）：

```text
event: 'http.request'
requestId
method
path
status
durationMs
userId（仅在请求已通过 JwtAuthGuard 时输出）
```

```text
requestId：仅当入站 x-request-id 匹配 /^[A-Za-z0-9._-]{1,100}$/ 时沿用，否则生成 randomUUID()
requestId 通过响应头 x-request-id 回传
不记录 query string、header 与 body
```

认证事件日志（`AuthService`）：登录成功 / 登录失败 / 刷新成功 / 刷新失败，只记录 userId 与结果。

> 当前**没有** Admin 写操作审计日志（Admin 侧不存在内容写入端点）。

Redact（命中即输出 `[REDACTED]`，含 `*.` 与 `headers.` 变体）：

```text
password / passwordHash / token / accessToken / refreshToken / secret / authorization / cookie
*.password / *.passwordHash / *.token / *.accessToken / *.refreshToken / *.secret / *.authorization / *.cookie
headers.authorization / headers.cookie
```

禁止记录：

```text
password
JWT token
refresh token
sensitive secrets
```

---

# 42. API Transaction Rules

旧 Admin 内容 CRUD（Create / Update Work / Lab / Writing / Experience）已随决策 D-1 下线，
当前**不存在任何内容写入端点**，因此也不存在内容写事务。

仍然生效的写路径规则：

```text
媒体上传：storage.put() 成功后才创建数据库记录；数据库创建失败则补偿删除已写入对象（见 §16.1）
媒体删除：先删除存储对象，成功后再删除数据库记录；存储删除失败 → 503 STORAGE_DELETE_FAILED，数据库记录保留（见 §16.4）
联系表单：单条 contact_messages 记录写入
```

如果未来重新引入内容写入端点，涉及多条记录（本体 + translations + 关系表）的操作必须使用数据库 Transaction，
任一步失败整体 ROLLBACK。

---

# 43. API Acceptance Criteria

API v1 必须满足：

## Authentication

- [ ] Admin login works
- [ ] JWT validation works
- [ ] Admin Guard works
- [ ] Unauthorized requests return 401
- [ ] Forbidden requests return 403

## Content

- [ ] Public Work list / detail works（快照读取）
- [ ] Public Lab list / detail works（快照读取）
- [ ] Public Writing list / detail works（快照读取）
- [ ] Public Experience list works（快照读取）
- [ ] Public Category / Tag list works（快照派生）
- [ ] Admin 只读内容源 `/api/v1/admin/knowledge-content/*` works
- [ ] Admin 只读 reference（categories / tags / media）works
- [ ] Admin `/api/v1/admin/stats` 返回完整计数（含 services / profile / technology）
- [ ] 旧 `/api/v1/admin/{works,labs,writings,experiences}` 返回 404（已下线，决策 D-1）

## Public API

- [ ] Draft content never exposed
- [ ] Archived content never exposed
- [ ] Locale works
- [ ] Chinese fallback works
- [ ] Pagination works
- [ ] Sorting works
- [ ] Filtering works

## Media

- [x] Upload works                （Phase 4-F.2 / 4-F.3 阶段验证）
- [x] File validation works       （MIME / 扩展名 / magic bytes，Phase 4-F.2）
- [x] File size validation works  （≤10MB；像素上限 40MP）
- [x] Invalid file rejected       （统一 `FILE_UPLOAD_ERROR` + 稳定 reason）
- [x] Referenced media cannot be deleted（409 `MEDIA_IN_USE`）

> 以上为对应阶段的分项验证结果；跨全站的最终验收在 Phase 4-F.8 统一进行。

## Contact

- [ ] Contact submission works
- [ ] Validation works
- [ ] Rate limiting works
- [ ] Messages appear in Admin
- [ ] Message status can change

## Security

- [ ] Password never returned
- [ ] JWT never logged
- [ ] SQL injection protected
- [ ] XSS input handled
- [ ] Unauthorized Admin API rejected
- [ ] Mass assignment protected
- [ ] Upload abuse protected

## Documentation

- [ ] Swagger available
- [ ] DTO documented
- [ ] Authentication documented
- [ ] Error responses documented

---

# 44. API Development Order

Codex implementation顺序：

```text
1. Common infrastructure
        ↓
2. Config
        ↓
3. Prisma
        ↓
4. Auth
        ↓
5. Work
        ↓
6. Lab
        ↓
7. Writing
        ↓
8. Experience
        ↓
9. Category / Tag
        ↓
10. Media
        ↓
11. Contact
        ↓
12. Settings
        ↓
13. Swagger
        ↓
14. Integration tests
        ↓
15. Security review
```

---

# 45. V1 API Scope

V1 必须实现：

```text
Authentication（login / refresh / logout / me）
Public 内容读取（Work / Lab / Writing / Experience，快照派生）
Public Categories / Tags（快照派生）
Admin 只读内容源（/api/v1/admin/knowledge-content/*）
Admin 只读参考数据与统计（categories / tags / media / stats）
Media（Admin 上传 / 列表 / alt 更新 / 删除）
Contact（Public 提交 + Admin 消息管理）
Settings（Public 只读）
Health
```

V1 不实现：

```text
Admin 内容写入（旧 /api/v1/admin/{works,labs,writings,experiences} CRUD 已下线，决策 D-1）
Admin Category / Tag 写入
Knowledge Base 写入通道
媒体进入 Public 内容的闭环（R-20，需外部 Knowledge Base 支持媒体引用）
Refresh Token 撤销 / 会话表（决策 D-8）
S3 / MinIO 运行时接入
Comments
Newsletter
Social Login
Payment
Realtime
Advanced Search
Analytics Engine
GitHub Sync
AI Content Assistant
Microservices
```

这些属于未来版本。

---

# 46. Final API Architecture

最终：

```text
                    ┌───────────────┐
                    │   Nuxt 3      │
                    │   Frontend    │
                    └───────┬───────┘
                            │
                       HTTPS / JSON
                            │
                            ▼
                    ┌───────────────┐
                    │    NestJS     │
                    │   REST API    │
                    └───────┬───────┘
                            │
              ┌─────────────┼─────────────┐
              │             │             │
              ▼             ▼             ▼
           Prisma         Auth        Object Storage
              │
              ▼
        ┌───────────────┐
        │  PostgreSQL   │
        └───────────────┘
```

API 核心原则：

```text
Simple
Predictable
Secure
Typed
Documented
Testable
```

**Status: Approved v1.0**
