# Eson_Web 代码审查修改文档（2026-12-16）

> 本文档整理自 2026-12-16 对 `main`（commit `310c43d`）的全量代码审查结果，作为后续修复与重构的任务清单。
> 文档中的行号以审查时基线为准；实施前请重新核对当前代码。
> `P1`：正确性 / 安全 / 高风险数据问题；`P2`：API 契约、条件触发的功能或边界问题；`P3`：可维护性、一致性与低风险改进。

## 1. 基线与审查验证记录

| 项目 | 内容 |
|---|---|
| 基线 | `main` @ `310c43d807e1c349a7e3bd7a0c041b6cc0eb87ca`（与本地 `origin/main` 一致，工作区干净） |
| 已执行 | `pnpm typecheck`（通过）、`pnpm test`（前端 381 / 后端 309 通过）、`pnpm build`（通过） |
| 只读核对 | Node 脚本验证生成快照 locale/status 分布；验证 zh-CN `category=platform` 筛选命中 0 条、en-US 命中 1 条 |
| 未执行 | 后端 e2e（需要真实 PostgreSQL，未确认 `DATABASE_URL` 指向专用测试库） |
| 不适用 | Lint / 格式化（仓库未配置脚本） |
| 本轮改动 | 仅新增本文档，不修改业务代码 |

## 2. 修改总览

| 编号 | 优先级 | 领域 | 问题摘要 | 主要文件 |
|---|---|---|---|---|
| R-01 | P1 | CLI / 数据安全 | `content:import --dry-run` 仍写翻译与关系表 | `backend/src/content-import.ts` |
| R-02 | P1 | 内容 API | 默认语言 zh-CN 下 Public `category` 筛选失效；taxonomy 与快照脱节 | `backend/src/modules/knowledge-content/knowledge-content.service.ts` |
| R-03 | P1 | 认证 | `JwtAuthGuard` 缺省角色为 `ADMIN`、不校验用户状态；未要求两个 JWT secret 不同 | `backend/src/modules/auth/jwt-auth.guard.ts`、`backend/src/config/env.ts` |
| R-04 | P1 | 认证 | 登录时序可枚举账号；refresh 无限流；logout 不撤销 token | `backend/src/modules/auth/auth.service.ts`、`auth.controller.ts` |
| R-05 | P1 | 健壮性 | 畸形 Cookie 的 `decodeURIComponent` 抛错导致 500 | `backend/src/common/utils/cookies.ts` |
| R-06 | P2 | API 契约 | 健康检查 503 仍返回 `success: true` | `backend/src/health/health.controller.ts` |
| R-07 | P2 | API 契约 | 413 等状态映射为 `INTERNAL_ERROR`；P2003 未全局映射；JSON body 上限未声明 | `backend/src/common/filters/all-exceptions.filter.ts`、`backend/src/main.ts` |
| R-08 | P2 | 校验 | 翻译数组允许为空、重复 locale 未拦截且被误报为 slug 冲突 | `backend/src/modules/admin/shared/create-content.dto.ts` |
| R-09 | P2 | 旧 Admin CRUD | `publishedAt: null` 可清空 `PUBLISHED` 记录发布时间 | `backend/src/modules/admin/**/admin-*.service.ts`、`frontend/app/utils/content-form.ts` |
| R-10 | P2 | 认证 / 文档 | Refresh Cookie 实际 `SameSite=Lax`、`Path=/`，与 `docs/API.md` 不一致且作用域偏宽 | `backend/src/common/utils/cookies.ts`、`docs/API.md` |
| R-11 | P2 | 公共 API | 列表 locale 回退在“目标语言存在但非 public”时丢条目；`sort=createdAt` 语义错误 | `backend/src/modules/knowledge-content/knowledge-content.service.ts` |
| R-12 | P2 | 前端 / 契约 | 列表面板 401 不会自动刷新 access token，与其他 Admin 模块行为不一致 | `frontend/app/composables/useAdminContentList.ts` |
| R-13 | P2 | SEO / 展示 | Work/Lab cover 未渲染且未进入 `og:image`；Writing 覆盖图片时未覆盖 alt | `frontend/app/app.vue`、`frontend/app/pages/work/[slug].vue`、`frontend/app/pages/lab/[slug].vue`、`frontend/app/pages/writing/[slug].vue` |
| R-14 | P2 | 性能 | 字体依赖 Google Fonts 外链，大陆部署易阻断/降级 | `frontend/nuxt.config.ts` |
| R-15 | P2 | 本地安全 | 本地 MinIO 映射所有网卡且使用默认口令；backend dev 无故依赖 minio | `docker-compose.yml` |
| R-16 | P2 | SEO / 边界 | `robots.txt` 的 `Disallow: /admin/` 不匹配 `/admin`；CSR shell 无 SSR noindex | `frontend/server/routes/robots.txt.ts`、`docker/caddy/Caddyfile` |
| R-17 | P2 | 可访问性 | Admin 移动抽屉缺少焦点陷阱与可访问名称 | `frontend/app/layouts/admin.vue` |
| R-18 | P2 | 可观测性 | 已声明 `pino` 依赖但未使用，请求/认证事件日志缺失 | `backend/package.json`、`backend/src/main.ts` |
| R-19 | P2 | 架构 | 旧 CMS 服务、旧 Admin 编辑页、旧前端 service 等死代码与双管线并存 | 见 R-19 明细 |
| R-20 | P2 | 架构 / 产品 | 媒体库已实现但无法通过权威内容源进入 Public 内容 | `docs/CONTENT-PIPELINE.md`、`frontend/app/data/content.generated.ts` |
| R-21 | P3 | 可移植性 | 生成快照硬编码生产媒体绝对 URL `https://esonji.cn/...` | `frontend/app/data/content.generated.ts` |
| R-22 | P3 | 前端 / 低风险 | 列表 key、未知 Lab 状态、消息筛选刷新、上传重复请求、query 变更响应性、Store 竞态等 | 见 R-22 明细 |
| R-23 | P3 | 后端 / 低风险 | seed 邮箱未小写、数值环境变量未校验、JSON-LD 未转义 `<`、UA 保存策略 | 见 R-23 明细 |
| R-24 | P3 | 文档 | AGENTS / ARCHITECTURE / API / README 与实现多处漂移 | 见 R-24 明细 |

---

## 3. P1 修改项明细

### R-01 `content:import --dry-run` 仍写数据库

- **位置**：`backend/src/content-import.ts:190-254`
- **现状**：已有记录分支仅用 `if (!dryRun)` 保护 `content.update`；随后的翻译 upsert（211-226）与 category/tag join upsert（228-254）无条件执行。CLI 同时打印 `DRY-RUN (no writes)`。
- **修改方案**：
  - 在已有记录分支完成 `stats.updated += 1` 后，若 `dryRun` 为真直接 `return`（或在函数顶部计算 `existing` 后统一早退），确保整个函数在 dry-run 下零写入。
  - 为 dry-run 下引用校验与统计保留清晰语义，避免“统计说会更新但实际跳过了校验”。
- **验收标准**：
  - 对已有数据的数据库执行 `pnpm --filter backend content:import -- --dry-run` 后，`updated_at`、翻译表与 join 表内容均无变化。
  - 正常执行（非 dry-run）行为保持不变。
- **测试要求**：新增 CLI/service 单测（mock Prisma client），断言 dry-run 对已有记录不调用 `update` / `upsert` / `create`。

### R-02 Public 分类筛选在 zh-CN 下失效，taxonomy 与快照脱节

- **位置**：`backend/src/modules/knowledge-content/knowledge-content.service.ts:219-233`；`backend/src/modules/taxonomy/taxonomy.service.ts`
- **现状**：
  - 快照中 `categories` 是本地化显示名（zh-CN 为 `"平台"`，en-US 为 `"Platform"`），筛选逻辑却是 `slugify(query.category)` 与这些显示名比对。实测 `?category=platform` 在 zh-CN 命中 0 条、en-US 命中 1 条，而 DTO 只允许 ASCII slug，导致默认语言下分类筛选不可用。
  - `/api/v1/categories`、`/api/v1/tags` 读取的是 PostgreSQL 旧表，slug 与快照内容无关。
- **修改方案**（推荐）：
  1. 在 Knowledge Base 生成阶段为分类输出稳定 slug（例如快照保留 `categories` 显示名，同时增加 `categorySlugs`；或改为 `categories: [{ slug, name }]` 并由前端映射显示名）。
  2. `publicList` 过滤使用 slug；`toPublicSummary` 继续返回展示所需字段（如需兼容旧响应，可保留 `categories: string[]` 并新增内部 slug 字段，不对外暴露内部字段）。
  3. 让 `/categories`、`/tags` 从同一快照派生（或明确标记旧接口为 deprecated），保证“筛选值”与“分类列表”同源。
- **验收标准**：
  - `GET /api/v1/work?category=platform&locale=zh-CN` 与 `locale=en-US` 均返回 `eson-web`。
  - `GET /api/v1/work?tag=nuxt` 正常过滤；非法 slug 仍由 DTO 返回 400。
  - `/api/v1/categories` 返回的 slug 可直接用于内容筛选。
- **测试要求**：
  - 后端 e2e 覆盖 zh-CN / en-US 的 category 与 tag 过滤（需在安全测试库执行）。
  - 快照生成契约测试同步更新（`frontend/tests/unit/generated-content.spec.ts` 等相关断言）。

### R-03 JWT 守卫信任 token 内容、缺省角色放行为 ADMIN

- **位置**：`backend/src/modules/auth/jwt-auth.guard.ts:33-42`；`backend/src/config/env.ts`
- **现状**：
  - `role: payload.role ?? 'ADMIN'`：任何用 `JWT_SECRET` 签发但缺少 `role` 的 token 会被当成管理员。当前仅有登录接口签发 access token，属潜在提权面。
  - Guard 不校验用户存在、`isActive` 或数据库中的当前角色，停止账号后旧 token 在 TTL（默认 15 分钟）内仍可访问 Admin API。
  - 未校验 `JWT_SECRET` 与 `JWT_REFRESH_SECRET` 不相同。
- **修改方案**：
  - `role` 缺失或非字符串时直接拒绝（返回 401/403），移除 `?? 'ADMIN'` 默认值；同时校验 `payload.sub` 为非空字符串。
  - 在 Guard 中（或经由 Service）校验用户仍存在且 `isActive === true`，角色以数据库为准；考虑请求级缓存或直接查询（Admin 流量低，可接受）。
  - `readEnv()` 在 production（建议同时覆盖非生产告警/拒绝）校验 `JWT_SECRET !== JWT_REFRESH_SECRET`，失败时 `EnvValidationError` 仅输出键名。
- **验收标准**：
  - 无 `role` claim 的合法签名 token 访问 `/api/v1/admin/*` 返回 401/403。
  - 停用管理员后，原 access token 立即被拒绝。
  - 两个 secret 相同时生产启动失败，错误信息不含 secret 值。
- **测试要求**：补充 `jwt-auth.guard.spec.ts`、`admin-role.guard.spec.ts`、`env.spec.ts`；更新 `auth.service.spec.ts`（如有）。

### R-04 登录时序枚举、Refresh 防护与登出撤销

- **位置**：`backend/src/modules/auth/auth.service.ts:36-53`；`backend/src/modules/auth/auth.controller.ts:28-68`
- **现状**：
  - 用户不存在或停用时在 `argon2.verify` 之前抛错，响应时间明显短于“用户存在但密码错误”。
  - `POST /auth/refresh` 未设置专项限流（仅全局 100/min）；每次刷新签发新 refresh token 但旧 token 仍有效；`logout` 只清 Cookie，被复制的 refresh token 仍可用至 7 天过期。
  - 登录成功/失败、刷新失败无认证事件日志。
- **修改方案**：
  - 对不存在/停用用户执行一次 dummy `argon2.verify`（使用预生成的固定 argon2 hash 常量），再抛 `invalidCredentials()`，对齐响应时间。
  - 为 `refresh` 增加 `@Throttle` 专项限流（例如 30 次/15 分钟/IP，具体值写入 `docs/API.md §16.8/§27`）。
  - 登出撤销：评估在 `User` 上增加 `tokenVersion`（或 `Session` 表）并在 access/refresh 校验时比对；若暂不引入 Schema 变更，则在文档中明确“无状态 JWT，登出仅清除浏览器 Cookie”的限制，并列入后续任务。
  - 认证事件日志与 R-18 一并落地（只记录事件、用户 id、结果，不记录密码/token/cookie）。
- **验收标准**：
  - 不存在账号与错误密码的登录响应时间在可接受误差范围内一致，且错误码/文案一致。
  - 超出 refresh 限流阈值返回 429 `RATE_LIMITED`。
  - 若实现 tokenVersion：登出后旧 refresh token 刷新返回 401。
- **测试要求**：`auth.service.spec.ts`（dummy verify 调用）、`auth.controller.spec.ts`（Throttle 元数据/刷新）、e2e 登录时序可用行为测试（不做过拟合的时间断言）。

### R-05 畸形 Cookie 触发 500

- **位置**：`backend/src/common/utils/cookies.ts:4-20`
- **现状**：`decodeURIComponent(rest.join('='))` 遇到非法百分号编码会抛 `URIError`，被全局过滤器处理为 500 `INTERNAL_ERROR`。
- **修改方案**：包裹 `try/catch`，解码失败返回 `null`（按未携带 refresh token 处理，走 401 `INVALID_TOKEN`）。
- **验收标准**：携带 `Cookie: refresh_token=%E0%A4%A` 请求 `/api/v1/auth/refresh` 返回 401，不产生 500。
- **测试要求**：新增 cookie 解析单测（正常、多段、`=` 在值内、非法编码）。

---

## 4. P2 修改项明细

### R-06 健康检查 503 仍返回 `success: true`

- **位置**：`backend/src/health/health.controller.ts:14-31`；`backend/src/common/interceptors/response.interceptor.ts`
- **现状**：数据库不可用时设置 HTTP 503，但返回体为 `{ success: true, data: { status: 'degraded', ... } }`。同时注意：若控制器直接返回带 `data/meta` 的完整错误 envelope，`ResponseInterceptor` 的 `isEnvelope` 会把它重写为 `success: true` 并丢弃 `error`。
- **修改方案**（推荐）：
  - DB 不可用时抛出统一 `AppError`（HTTP 503，新增稳定错误码如 `SERVICE_UNAVAILABLE`，或复用已约定错误码并写入 `docs/API.md`），由 `AllExceptionsFilter` 输出标准错误 envelope。
  - 或为健康检查单独返回非 envelope 响应并在 `ResponseInterceptor` 中显式绕过（需修改契约文档）；不推荐把错误塞进现有 envelope 结构。
- **验收标准**：
  - DB 正常：HTTP 200，`success: true`，`data.database === 'up'`。
  - DB 异常：HTTP 503，`success: false`，`data: null`，含稳定 `error.code`，且不泄露连接串/凭据。
- **测试要求**：更新 `health.controller.spec.ts` 与 e2e；检查 `docker-compose.prod.yml` healthcheck 仍能正确将 503 判为 unhealthy。

### R-07 错误码映射缺口与请求体上限

- **位置**：`backend/src/common/filters/all-exceptions.filter.ts:76-127`；`backend/src/main.ts`
- **现状**：
  - `statusToCode` 未映射 413/415 等状态；超过 Express 默认 JSON body 上限（约 100kb）时返回 HTTP 413 但 `error.code = INTERNAL_ERROR`；媒体上传对 413 则映射为 422 `FILE_UPLOAD_ERROR`，两者不一致。
  - Prisma `P2003` 仅部分 service 捕获，未捕获时返回 500。
  - 长文章 `content` 没有显式大小约束，容易触发上述 413。
- **修改方案**：
  - 在 `statusToCode` 中显式补充：413/415 → `VALIDATION_ERROR`（保持 HTTP 状态 413/415），422 → `VALIDATION_ERROR`，429 → `RATE_LIMITED`，503 → `INTERNAL_ERROR` 或约定的 `SERVICE_UNAVAILABLE`。
  - 全局映射 Prisma `P2003` 为 `409 CONFLICT`（或在文档明确由各 service 映射，并补遗漏点）；保留响应不含 Prisma 原始信息。
  - 在 `main.ts` 显式配置 JSON body 上限（如 `1mb`）并在 `docs/API.md` 记录；同时评估为 `content` 字段加 `MaxLength`（与 body 上限一致）。
- **验收标准**：
  - 非媒体接口超限请求返回 413 且 `error.code` 为约定值；媒体接口保持现有 `FILE_UPLOAD_ERROR` reason。
  - 引用不存在外键的请求返回 409 `CONFLICT`。
- **测试要求**：补充 `all-exceptions.filter.spec.ts`（新建或扩展）与相关 e2e。

### R-08 翻译数组空值与重复 locale 校验

- **位置**：`backend/src/modules/admin/shared/create-content.dto.ts:74-78`；`backend/src/modules/admin/shared/content-write.ts`；`backend/src/modules/admin/**/admin-*.service.ts`
- **现状**：
  - `translations` 仅 `@IsArray()`，允许空数组，与 `docs/API.md` “至少 1 条”不符。
  - 同一请求出现重复 locale：创建时触发唯一约束 `P2002`，再被 `mapContentWriteError` 误报为 `"Work slug already exists"`（409）；更新时循环 upsert 静默“最后一条生效”。
  - Experience 已有 `DUPLICATE_LOCALE` 校验，Work/Lab/Writing 未复用。
- **修改方案**：
  - 为 Work/Lab/Writing 的 translations 增加 `@ArrayMinSize(1)`；抽取公共重复 locale 校验（400 `VALIDATION_ERROR` + `details[].code = DUPLICATE_LOCALE`），Create 与 Update 均执行。
  - 同步核对 `docs/API.md §10.5/§11.1/§12.3` 与测试。
- **验收标准**：
  - `translations: []` 返回 400 `VALIDATION_ERROR`。
  - 重复 locale 返回 400 且包含 `DUPLICATE_LOCALE`，不再返回 409 slug 冲突。
- **测试要求**：DTO 单测 + 各 Admin service/controller 单测 + e2e 覆盖创建/更新。

### R-09 旧 Admin CRUD 的 `publishedAt` 一致性

- **位置**：`backend/src/modules/admin/work/admin-work.service.ts:166-170`；`admin-lab.service.ts:156-160`；`admin-writing.service.ts:165-169`；`frontend/app/utils/content-form.ts:175`
- **现状**：仅传 `publishedAt: null` 而不同时传 `status` 时，Service 直接把已有 `publishedAt` 置空，产生 `PUBLISHED + published_at NULL` 的不一致记录；旧表单也固定发送 `publishedAt: form.publishedAt || null`。
- **修改方案**：
  - Service 层强制不变量：当最终状态为 `PUBLISHED` 时，禁止把 `publishedAt` 置空（可返回 400 `VALIDATION_ERROR`，或忽略 null 保持原值；需在 `docs/API.md` 明确选择）。
  - 表单 `toContentPayload` 仅在状态为 `PUBLISHED` 且用户显式填写时发送 `publishedAt`，空值不发送。
  - 若执行 R-19 下线旧 CRUD，则本项随旧接口一起移除，仍建议先补不变量与测试避免下线前继续产生脏数据。
- **验收标准**：任何更新路径都不会产生 `status = PUBLISHED` 且 `published_at IS NULL` 的行。
- **测试要求**：各 Admin service 单测 + 更新 `frontend/tests/unit/*-form.spec.ts`。

### R-10 Refresh Cookie 范围与文档一致

- **位置**：`backend/src/common/utils/cookies.ts:28-42`；`docs/API.md §4.1`
- **现状**：注释与文档写 `SameSite=Strict; Path=/api/v1/auth`，实际为 `sameSite: 'lax'`、`path: '/'`。Admin 为 CSR 且生产应用同域，当前实现比必要范围更宽，并让 Cookie 在所有路径及前端 SSR 请求中都被携带。
- **修改方案**：
  - 将 Cookie `path` 收窄为 `/api/v1/auth`；`clearRefreshCookie` 必须使用相同 `path`。
  - 评估 `sameSite: 'strict'`（生产同域、开发 localhost 跨端口仍为 same-site，refresh 为同站 XHR）；若确认有跨站顶层跳转后立即调用 refresh 的场景，再保留 `lax` 并在注释与 `docs/API.md` 写明原因。
  - 确认 CORS/Cookie 行为后同步更新 `docs/API.md §4.1` 与 `docs/ARCHITECTURE.md §20`。
- **验收标准**：登录响应 `Set-Cookie` 属性与文档完全一致；刷新、登出在本地与生产拓扑下均正常。
- **测试要求**：cookie 工具单测（属性断言）与 auth e2e。

### R-11 Public 列表 locale 回退与排序语义

- **位置**：`backend/src/modules/knowledge-content/knowledge-content.service.ts:83-103、208-252`
- **现状**：
  - `publicRecords` 先收集目标语言全部记录（无论公开与否）的 id，再追加“目标语言不存在该 id”的 zh-CN 记录，最后按 `isPublic` 过滤。若某条目目标语言为 draft/非 public、zh-CN 为 public，列表会丢掉该条目；详情 `pickPublicRecord` 会回退 zh-CN，列表与详情不一致。当前快照 zh/en 状态完全一致（0 处差异），属潜在缺陷。
  - `publicList` 只特判 `publishedAt`、`updatedAt`，`ContentQueryDto` 允许的 `sort=createdAt` 会落到 `order` 字段排序，与文档语义不符。
- **修改方案**：
  - 按 id 分组：优先选“目标语言且公开”的记录；不满足则回退“zh-CN 且公开”的记录；两者都无则过滤掉。为纯函数抽取（如 `selectPublicRecords`）便于单测。
  - 排序增加 `createdAt` 分支（或明确从 Public 白名单移除 `createdAt` 并同步文档/DTO）；所有排序增加稳定的 id tiebreaker。
- **验收标准**：构造一条“en-US draft / zh-CN published”的数据时，en-US 列表与详情均可正确回退展示 zh-CN；`sort=createdAt` 行为与文档一致或参数被拒绝。
- **测试要求**：抽取纯函数单测覆盖混语言状态、缺失语言、空数据；必要时补 e2e。

### R-12 Admin 通用列表缺失 401 自动刷新

- **位置**：`frontend/app/composables/useAdminContentList.ts:45-64`；对比 `useAdminStats.ts`、`useAdminKnowledgeContent.ts`
- **现状**：只有部分模块在 401 时会调用 `auth.restore()` 重试；媒体库、消息、旧内容列表等在 access token 过期后翻页/改筛选会直接进入错误态。
- **修改方案**：
  - 在共享 Admin 请求层（如 `createAdminContentResource` 的包装 composable 或 `useAuthStore.ensureFresh`）统一处理：401 时 `restore()` 成功则重放一次请求，失败则抛出让页面跳转登录或提示会话过期。
  - 明确并发保护：多个请求同时 401 时只触发一次 `refresh()`（配合 R-22 的 Store pending Promise）。
- **验收标准**：模拟 access token 过期后翻页，请求自动刷新并成功返回；refresh 也失效时显示统一错误/跳转登录，不出现重复刷新风暴。
- **测试要求**：composable 单测（mock auth/service），覆盖首次 401 成功重试、重试仍失败、并发 401。

### R-13 Cover 与 OG 图片行为

- **位置**：`frontend/app/app.vue:12-35`；`frontend/app/pages/work/[slug].vue`；`frontend/app/pages/lab/[slug].vue`；`frontend/app/pages/writing/[slug].vue:41-43、115-120`
- **现状**：
  - 生成快照中 `eson-web` 有 `cover`，但 Work/Lab 详情与列表均未渲染封面，也未把封面用于 `og:image`；与 `docs/API.md §16.6` “Cover 覆盖 Work/Lab/Writing 且是唯一 og:image 来源”不一致。
  - `app.vue` 全局设置了带 `key` 的默认 `og:image`、`og:image:alt`、`twitter:image`、`twitter:image:alt`；Writing 详情覆盖了 `og:image` / `twitter:image`，但未覆盖 alt，未来文章有封面时 alt 会仍描述默认品牌图。
- **修改方案**：
  - 抽取共用 composable/工具（如 `useCoverMeta`）统一解析 cover、生成页面封面展示与 `og:image` / `twitter:image` 及其 alt，并在无封面时保留默认图；所有详情页使用同一实现。
  - 若产品决定 Work/Lab 不展示封面，则修改 `docs/API.md §16.6` 与相关 README，明确仅 Writing 使用 cover，避免契约与实现冲突（需产品确认，见第 6 节）。
- **验收标准**：有 cover 的页面正文与 OG/Twitter meta 同步呈现同一图片与正确 alt；无 cover 页面保持默认图与默认 alt，且每页只有一个 `og:image`。
- **测试要求**：工具函数单测（相对/绝对 URL、无 alt 回退、alt 覆盖）；构建后用 SSR HTML 抽查 `og:image`/`og:image:alt` 唯一性。

### R-14 Google Fonts 外链自托管

- **位置**：`frontend/nuxt.config.ts:31-37`
- **现状**：`fonts.googleapis.com` / `fonts.gstatic.com` 样式与字体外链对所有页面生效。站点面向含中国大陆的访问环境，Google Fonts 常被阻断或高延迟，导致字体回退与渲染阻塞。
- **修改方案**：
  - 下载所需字体子集（IBM Plex Sans / IBM Plex Mono / Noto Sans SC 对应字重），放入前端静态资源目录，以本地 `@font-face` + `font-display: swap` 声明；移除 Google preconnect/stylesheet。
  - 在页面 head 中仅 preload 关键字体文件；核对 `frontend/tests/unit/design-tokens.spec.ts`、`aurora-tokens.spec.ts` 等对字体声明的断言。
  - 保持字体文件许可证文件随仓库留存（SIL OFL）。
- **验收标准**：构建产物与 SSR HTML 不再引用 `fonts.googleapis.com` / `fonts.gstatic.com`；无外网时字体与排版正常。
- **测试要求**：静态检查/单测断言 `nuxt.config.ts` 无第三方字体链接；构建产物检索；人工视觉核对。

### R-15 本地 MinIO 暴露与无用依赖

- **位置**：`docker-compose.yml:26-43、59-63`
- **现状**：MinIO 映射 `9000:9000`、`9001:9001` 到所有网卡，默认凭据为 `eson / eson_local_dev_only`；Postgres 已正确绑定 `127.0.0.1`。应用当前未接入 MinIO，但 backend dev 服务 `depends_on: minio`。
- **修改方案**：
  - 将 MinIO 端口改为 `127.0.0.1:9000:9000`、`127.0.0.1:9001:9001`；或将其移入独立 profile/从默认 compose 移除并同步 `docs/ARCHITECTURE.md`、README。
  - 从本地 backend 的 `depends_on` 中移除 minio。
  - 不修改生产编排拓扑。
- **验收标准**：`docker compose config` 中 Postgres 与 MinIO 均只绑定回环地址（或 MinIO 不再默认创建）；启动 `--profile app` 不因 MinIO 未运行而失败。
- **测试要求**：人工核对 compose 配置输出；文档同步。

### R-16 `/admin` 路径抓取边界

- **位置**：`frontend/server/routes/robots.txt.ts:18-27`；`docker/caddy/Caddyfile`；`frontend/nuxt.config.ts:57-59`
- **现状**：`Disallow: /admin/` 不匹配精确路径 `/admin`；`/admin/**` 为 `ssr: false`，页面内的 `useSeoMeta({ robots: 'noindex' })` 只存在于客户端执行结果，SPA shell HTML 不保证携带 noindex。
- **修改方案**：
  - `robots.txt` 增加 `Disallow: /admin`（同时覆盖 `/admin` 与子路径），保留 `/design-system`、`/api/` 规则。
  - 在 Caddy 站点块对 `/admin*` 响应注入 `X-Robots-Tag "noindex, nofollow"`（不改变路由转发）。
- **验收标准**：`/robots.txt` 包含 `Disallow: /admin`；请求 `/admin` 与 `/admin/login` 的响应头含 `X-Robots-Tag: noindex, nofollow`。
- **测试要求**：更新 robots 相关单测（如有）；本地 Caddy validate 或配置审查；人工请求头核对。

### R-17 Admin 移动抽屉可访问性

- **位置**：`frontend/app/layouts/admin.vue:52-65`
- **现状**：`role="dialog" aria-modal="true"` 的移动导航无焦点陷阱、无 `aria-label`/`aria-labelledby`，仅在容器内响应 Escape；关闭时焦点可能留在已卸载节点。
- **修改方案**：
  - 复用 `frontend/app/composables/useDialogFocusTrap.ts`（或抽取通用抽屉组件），打开时记录触发按钮并聚焦首个可聚焦元素，Tab/Shift+Tab 循环，关闭归还焦点。
  - 为 dialog 提供可访问名称（复用 `admin.nav.label` 或新增双语 key）。
- **验收标准**：键盘可完整在抽屉内循环操作，Escape 关闭并归还焦点；读屏可获知对话框名称。
- **测试要求**：现有单测体系无组件测试环境，需做人工键盘 + 读屏检查并记录；若后续引入组件测试可补自动化。

### R-18 结构化日志（pino）落地

- **位置**：`backend/package.json:34`；`backend/src/main.ts:15`；`docs/ARCHITECTURE.md §46`；`README.md:36`
- **现状**：`pino` 已在 dependencies 中但代码中没有任何引用，Nest 使用默认文本 Logger；无请求日志/request id、无认证事件与管理写操作日志。
- **修改方案**（需二选一，建议接线）：
  - 方案 A（推荐）：在不新增依赖的前提下用现有 `pino` 实现 Nest `LoggerService` 并 `app.useLogger(...)`；增加请求日志中间件/拦截器（method、path、status、duration、request id、user id，不记录 body/query 中的敏感值）；对 `authorization`、`cookie`、`set-cookie`、`password`、`token` 等配置 redact。认证事件在 AuthService/AuthController 记录成功/失败/刷新/登出。
  - 方案 B：移除未使用的 `pino` 依赖并更正 AGENTS/README/ARCHITECTURE 的技术栈描述。
- **验收标准**：生产日志为 JSON 结构化输出且不含 token/cookie/密码；请求具备可追踪 request id；`docs/ARCHITECTURE.md §46` 与实现一致。
- **测试要求**：日志 redact 单测（构造含敏感 header 的请求日志，断言输出脱敏）；类型检查与单测。

### R-19 旧 CMS 管线与死代码收口

- **位置与现状**：
  - 后端：`backend/src/modules/work/work.service.ts`、`lab/lab.service.ts`、`writing/writing.service.ts`、`experience/experience.service.ts` 仍由各自 Module 注册，但 Controller 已全部改用 `KnowledgeContentService`；旧 Admin CRUD（`/api/v1/admin/works|labs|writings|experiences`）仍可写 PostgreSQL，而 Public 不再读取这些表。
  - `backend/src/modules/admin/admin-reference.controller.ts:15-38` 直接在 Controller 内使用 Prisma，违反 AGENTS “Controller 保持薄”与 `docs/API.md §34`；其分类/标签数据来自旧库。
  - 前端：`frontend/app/services/work.service.ts`、`lab.service.ts`、`writing.service.ts`、`experience.service.ts` 未被 Public 页面使用；旧 Admin 编辑页（`pages/admin/work|lab|writing|experience/**`）及其 composable 被 `middleware/admin-content-legacy.ts` 重定向后不可达；`useScrolled`、`useCountUp`、`isPublicEmploymentTypeVisible` 无生产调用方。
- **修改方案**（建议按用户决策选择 A 或 B，见第 6 节）：
  - 方案 A（推荐）：正式下线旧内容 CRUD 与管理编辑页——移除未使用 Service/Module 注册、旧路由页面与前端 service/composable、旧 Admin CRUD 控制器与测试；如担心外部脚本调用，可保留短期的 410/`Deprecated` 响应并在 `docs/API.md` 标注移除计划，统一后删除。Reference 数据下沉 Service（若保留接口）。
  - 方案 B：保留兼容接口作为历史迁移用途——修复 R-08/R-09 的校验与一致性问题，移动 Prisma 访问到 Service，文档明确“写入不影响 Public”。同时在代码中标注 legacy 注释，避免继续被误当作权威 CMS。
- **验收标准**：不存在未被引用的生产 Service/页面/前台 service；Controller 不直接访问 Prisma；文档与实际端点一致；如下线接口，OpenAPI/README/API.md/测试同步更新。
- **测试要求**：随删除同步清理或保留对应测试；后端 typecheck、单测、构建通过；e2e 若保留下线前的兼容断言需更新。

### R-20 媒体进入 Public 内容的闭环

- **位置**：`docs/CONTENT-PIPELINE.md`；`frontend/app/data/content.generated.ts`；`frontend/app/pages/{work,lab,writing}/[slug].vue`
- **现状**：媒体上传、媒体库、MediaPicker 与旧编辑器已实现，但 Public 内容来自外部 Knowledge Base 生成快照（`gallery` 当前恒为空，封面靠手工写绝对 URL），管理员通过 `/admin/media` 上传的新媒体无法通过现有链路进入 Public 内容。README 中“MediaPicker 接入 Work/Lab/Writing 编辑器 / Public Cover & Gallery 已实现”描述的是旧 CMS 管线。
- **修改方案**（需要产品/架构确认，见第 6 节）：
  - 推荐：在 Knowledge Base 内容 schema 中支持媒体引用（如 media key/相对路径），由生成流程校验并在构建/运行时按 `MEDIA_PUBLIC_BASE_URL` 解析；或提供受控的“媒体清单导出 → Knowledge Base/构建”流程。
  - 在闭环落地前，先更新 `docs/CONTENT-PIPELINE.md`、`docs/API.md §16`、`README.md` 准确描述“媒体库为旧 CMS 管线保留，当前 Public 快照不消费媒体库”。
- **验收标准**：文档不再暗示媒体库可直接影响 Public；若实现闭环，管理员上传媒体后通过约定流程能在 Public 页面出现且 URL 域可配置。
- **测试要求**：文档核对；若实现内容契约则补生成/解析测试与相对路径解析单测。

---

## 5. P3 修改项明细

### R-21 生成快照硬编码生产媒体 URL

- **位置**：`frontend/app/data/content.generated.ts:479-482、1876-1879`
- **现状**：`cover.src` 为 `https://esonji.cn/media/...` 绝对地址，`resolveMediaUrl` 只解析相对路径，换域名/staging/拆分媒体域时仍请求生产域名。
- **修改方案**：生成器输出站点相对路径（如 `/media/...`），由 `resolveMediaUrl(url, apiBase)` 运行时按当前 `apiBase` origin 解析；或在生成阶段使用占位前缀并在加载时替换。同步调整 `frontend/tests/unit/generated-content.spec.ts:76-79` 的断言（当前要求 `^https://`），改为断言相对路径或允许的 origin 规则。
- **验收标准**：部署到非 `esonji.cn` 环境时封面请求指向当前部署媒体域；生产环境解析结果不变。
- **测试要求**：更新生成内容契约测试与 `cover.spec.ts`。

### R-22 前端低风险项

| 子项 | 位置 | 问题与修改建议 |
|---|---|---|
| 重复 v-for key | `pages/work/[slug].vue:167-170`、`pages/lab/[slug].vue:168-171`、`pages/writing/[slug].vue:189-192` | 以段落/列表文本或 `:key="item"` 作 key，内容重复时重复 key。改为稳定块 id（生成数据已提供）或 `index`。 |
| 未知 Lab 状态 | `components/lab/LabCard.vue:19-30`、语言包 | 映射表未命中时直接显示原始枚举；建议回退到通用安全文案，并在 `zh-CN.json` / `en-US.json` 补齐 `lab.status.archived` 等已知值。 |
| 消息筛选列表不同步 | `composables/useAdminMessages.ts:60-93`、`pages/admin/messages.vue` | 筛选 `UNREAD` 时把消息改为 `READ` 后仍留在当前列表。`setStatus` 成功后按当前筛选判断是否移除条目或触发 `refresh()`。 |
| 上传重复请求 | `composables/useAdminMediaLibrary.ts:74-76` | 设置 `list.query.page = 1` 会触发 watcher 请求，随后又显式 `await list.refresh()`；改为 `if (list.query.page !== 1) list.query.page = 1; else await list.refresh()` 或仅依赖 watch。 |
| query 参数响应性 | `pages/admin/content-source.vue:19-22`、`components/admin/AdminKnowledgeContent.vue:10-12、27` | `fixedKind` 只在初始化读取，同组件内 query `kind` 变化不会更新筛选。用 `watch(() => fixedKind, ...)` 同步。 |
| 管理员会话恢复竞态 | `frontend/app/stores/auth.ts:51-70` | `status === 'loading'` 时并发 `restore()` 立即返回当前 `isAuthenticated`，可能误判未登录。缓存进行中的 restore Promise，多个调用方共享同一结果。 |
| 生成快照全量打包 | `frontend/app/app.vue`、`components/site/SiteHeader.vue`、`SiteFooter.vue`、`data/content.generated.ts` | 根布局/页头页脚通过 `useGeneratedContent()` 引入约 107KB 双语快照，所有路由（含 `/admin/**`）都会打入客户端包。建议将品牌等站点常量抽为轻量静态模块，或按 locale 拆分/按需加载。 |
| 管理员统计类型 | `frontend/app/services/admin.service.ts:1-8` | 后端 `/admin/stats` 已额外返回 `services/profile/technology`，前端接口未声明。按最终契约补齐或标注可选；同步 API 文档（见 R-24）。 |

### R-23 后端低风险项

| 子项 | 位置 | 问题与修改建议 |
|---|---|---|
| seed 邮箱大小写 | `backend/prisma/seed.ts:57-58` | 直接使用 `ADMIN_EMAIL` 原值，登录查询会 `toLowerCase()`；环境变量含大写时 seed 管理员无法登录。创建/查找前统一 `trim().toLowerCase()`。 |
| 数值环境变量校验 | `backend/src/config/env.ts:171-177` | `PORT`、`JWT_ACCESS_TTL`、`JWT_REFRESH_TTL` 直接 `Number()`，非法值产生 `NaN` 在运行时才失败。fail-fast 校验为正整数并给出键名错误；补 `env.spec.ts`。 |
| JSON-LD 转义 | `pages/index.vue`、`about.vue`、`experience.vue`、`work|lab|writing` 列表/详情 | 多处 `innerHTML: JSON.stringify(...)` 未转义 `<`，内容含 `</script>` 时可能破坏 script 边界。抽出 `serializeJsonLd()`，把 `<` 替换为等价的 Unicode 转义序列（反斜杠 u003c，或使用等价的安全序列化方式）。 |
| 访客 UA 保存 | `backend/src/modules/contact/contact.service.ts:21` | 保存 `userAgent` 与“最小化访客数据”原则存在张力，且 Admin 不返回该字段。确认是否业务必需；若不必要则停止写入（需评估现有列兼容性，不必改 Schema）或补充保留期限说明。 |
| 生成快照品牌硬编码？ | `frontend/app/data/content.generated.ts` | 与 R-22 打包项一起评估，保持生成文件禁止手改。 |

### R-24 文档同步清单

统一在代码修复后同步，避免文档继续误导开发：

- `AGENTS.md §1`、`docs/ARCHITECTURE.md §5`、`README.md`：前端并未使用 GSAP、Lenis（源码与 `frontend/package.json` 均无，实际为 CSS + rAF）；ARCHITECTURE 的 Three.js/Playwright 描述也需按现状修正（Playwright 仅作为 Vitest 传递依赖，无跨端用例）。
- `README.md:36` 与 `docs/ARCHITECTURE.md §46`：与 R-18 日志方案保持一致（接线 pino 或移除描述）。
- `docs/API.md`：
  - §4.1 Cookie 属性与 R-10 实现一致；
  - §10.8 媒体列表分页描述与 §16.2/实现一致；
  - `/api/v1/admin/stats` 响应补充 `services/profile/technology`（与前端类型同步）；
  - §16.6 Cover/OG 与 R-13 最终产品决策一致；
  - 健康检查 503 响应（R-06）、错误码（R-07）与请求体上限；
  - §10.5/§11.1/§12.3 翻译校验（R-08）。
- `README.md:207` “镜像骨架未实际运行验证”与后文 Phase 5 已完成表述冲突；末尾“systemd 调度已启用”与 `docker-compose.prod.yml` / ARCHITECTURE 中“定时调度属 Phase 5-H+ 未开始”冲突，需核实后统一。
- `backend/src/common/utils/ip-hash.ts:4-6` 注释称“缺失时退化为进程内固定盐并打印提示”，实际由 `env.ts` 提供开发默认值且无该日志，修改注释或补实现。
- 新增/修改的相对链接需实际存在，完成后执行 `git diff --check`。

---

## 6. 需要用户确认的决策项

| 编号 | 决策问题 | 推荐选项 | 影响范围 |
|---|---|---|---|
| D-1 | 旧 Admin 内容 CRUD（works/labs/writings/experiences）与旧编辑页是下线还是继续兼容？ | 下线：移除未使用后端 Service/控制器/前端页面，必要处短期返回 410 并更新文档 | 后端模块、e2e、前端大量文件、docs/API.md、README |
| D-2 | 媒体如何进入 Public 内容？ | Knowledge Base 支持媒体引用（相对 key）+ 生成/运行时按 `MEDIA_PUBLIC_BASE_URL` 解析 | 生成器（仓库外）、快照契约、Public 页面、文档 |
| D-3 | Public 内容 API 是否继续作为对外契约保留？ | 保留并修复 R-02/R-11，使其与页面共用快照语义 | 后端 knowledge-content、taxonomy、文档、测试 |
| D-4 | 是否收紧 Refresh Cookie 为 `Path=/api/v1/auth` + `SameSite=Strict`？ | 是；生产同域与本地开发均适用 | 后端 cookies、auth 测试、docs/API.md |
| D-5 | Work/Lab 是否展示 cover 并用于 `og:image`？ | 按现有文档实现；如否，更新文档仅 Writing 使用 | 前端详情页/列表、SEO、docs/API.md |
| D-6 | 是否自托管字体（引入字体二进制文件，仓库体积增加）？ | 是，按所需字重/子集控制体积 | 前端 public/assets、nuxt.config、设计文档 |
| D-7 | pino 日志是接入还是移除依赖？ | 接入现有 pino 实现结构化日志与 redact | 后端 main、logger、文档 |
| D-8 | 是否引入 refresh token 撤销（`tokenVersion`/会话表）？ | 若需要“登出即失效”，需 Prisma Schema + migration；否则文档明确无状态限制 | Prisma schema/migration、auth、数据兼容 |
| D-9 | JSON body 上限与 `content` 最大长度取值？ | 如 1mb，并同步 DTO MaxLength 与 API 文档 | main.ts、DTO、docs/API.md |

## 7. 建议实施顺序

1. **第一批（低风险、独立、立即消除数据/安全问题）**：R-01、R-05、R-03、R-04（不含撤销决策部分）、R-07。
2. **第二批（API 契约与真实功能缺陷）**：R-02、R-06、R-08、R-09、R-10、R-11、R-12、R-21。
3. **第三批（架构决策后收口）**：按 D-1/D-2/D-3 执行 R-19、R-20、R-02 文档部分；随后 R-13、R-14、R-15、R-16、R-17、R-18。
4. **第四批（一致性、体验与文档）**：R-22、R-23、R-24 及剩余设计决策。

每批完成后按 `docs/development/QUALITY-GATES.md` 选择验证门禁；涉及 Auth/API/媒体/安全的修改须补回归测试并同步文档。

## 8. 回归验证清单

- 通用：`pnpm typecheck`、`pnpm test`；涉及配置/构建/路由时追加 `pnpm build`。
- 后端 API/Auth/数据修改：在确认 `DATABASE_URL` 指向专用测试库后执行 `pnpm --filter backend test:e2e`。
- 文档/配置修改：`git diff --check`；未跟踪文件检查空白与末尾换行；文档相对链接核对。
- 前端 SEO/可访问性修改：SSR HTML 抽查 `og:image`、`og:image:alt`、`canonical`、`robots`、`X-Robots-Tag`；键盘/焦点/读屏检查记录。
- 不执行生产部署、数据库重置或对来源不明数据库的测试；涉及 Prisma Schema 的决策（D-8）须单独评审迁移与回滚。

## 9. 明确不在本文档范围内

- S3 / MinIO 运行时接入、图片优化管线（srcset/压缩/转码/CDN）、CSP 启用、定时备份与 offsite 落地等在现有文档中已标为 deferred 的内容。
- Prisma Schema 变更（除 D-8 用户确认后另行任务）。
- 生产环境变更、镜像发布、Git commit / push（需用户明确要求）。
