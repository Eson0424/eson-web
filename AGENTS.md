# Eson_Web 项目级开发规范

本文件是 Eson_Web 仓库唯一的项目级规则入口，适用于整个仓库。详细规范见
[开发文档索引](docs/development/README.md)；发生冲突时以本文件的项目边界和授权规则为准，并同步修正详细文档。

## 1. 项目事实

- 仓库是 pnpm workspace monorepo，固定包管理器为 `pnpm@12.4.1`，Node.js 要求 `>=20`。
- `frontend/` 使用 Nuxt 4、Vue 3、TypeScript、Pinia、`@nuxtjs/i18n`、Tailwind CSS；动效为 CSS + requestAnimationFrame（未使用 GSAP / Lenis / Three.js）。
- `backend/` 使用 NestJS 12、TypeScript、Prisma 7、PostgreSQL，并包含 JWT、class-validator、Helmet、Pino 和媒体存储抽象。
- Public 站点以 SSR 为主；`/admin/**` 为 CSR，避免 access token 进入 SSR HTML。
- Public API 位于 `/api/v1`，Admin API 位于 `/api/v1/admin/*`；成功与错误响应使用统一 envelope。
- Public 业务内容由外部 `ESON-Knowledge-Base` 生成到 `frontend/app/data/content.generated.ts`；Public 页面、sitemap 与结构化数据读取该快照，不再把数据库内容 API 当作第二事实源。
- Admin 统一内容源位于 `/admin/content-source`，通过受 JWT + ADMIN 保护的后端接口读取同一版本的管理快照；当前没有安全的 Knowledge Base 写入通道，因此 Admin 不具备内容写入能力。旧 PostgreSQL CMS 端点（`/api/v1/admin/works|labs|writings|experiences`）与旧 Admin 编辑页已下线，不得在文档或汇报中描述为现有能力。
- 媒体库（`/admin/media`）不进入 Public 内容：Public 只读取生成快照，媒体闭环需要外部 Knowledge Base 支持媒体引用，尚未实现。
- 内容是 `zh-CN` / `en-US` 双语，默认 `zh-CN`，i18n strategy 为 `no_prefix`，缺失翻译回退 `zh-CN`。
- Admin 使用 JWT：Access Token 走 `Authorization: Bearer`，Refresh Token 仅走 HttpOnly Cookie；V1 仅 `ADMIN` 可访问 Admin API。
- 媒体当前使用本地文件系统存储抽象；S3 / MinIO 运行时接入尚未实现，不得在文档或汇报中描述为已完成。
- 事实来源优先级：当前代码与配置 > `docs/API.md` / `docs/DATABASE.md` / `docs/ARCHITECTURE.md` > 历史阶段说明。发现文档落后时，在本任务范围内同步文档。

## 2. 目录职责与边界

| 路径 | 职责 | 边界 |
|---|---|---|
| `frontend/app/pages/` | Public 与 Admin 路由页面 | 页面组织交互，不直接访问外部 API |
| `frontend/app/components/` | UI、common、领域与页面组件 | 可复用展示与交互；业务请求下沉到 composable/service |
| `frontend/app/composables/` | 页面状态、加载流程和领域交互 | 调用 service；不承载数据库或后端规则 |
| `frontend/app/services/` | HTTP 客户端、envelope 解包和 API/视图模型映射 | API 访问的唯一前端入口；组件不得直接 `fetch` |
| `frontend/app/stores/` | 跨页面客户端状态 | 不替代服务端事实或 API 契约 |
| `frontend/app/types/`、`utils/`、`data/` | 类型、纯辅助逻辑、已确认的静态内容 | 不虚构未确认的社交账号、状态或业务事实 |
| `frontend/i18n/locales/` | UI 文案翻译 | `zh-CN` 与 `en-US` 结构和语义保持一致 |
| `frontend/server/` | Nitro server routes / plugins | 不绕过既有 API 边界 |
| `backend/src/modules/` | 按领域划分的 NestJS Controller / Service / DTO | Controller 保持薄；业务规则在 service；避免跨模块直接复制业务 |
| `backend/src/common/` | 通用 DTO、错误、过滤器、拦截器与工具 | 只放真正跨模块且稳定的能力 |
| `backend/src/config/` | 集中环境配置与生产 fail-fast 校验 | 业务代码不散落读取 `process.env` |
| `backend/prisma/` | Schema、migration、seed | Schema/migration 是数据库事实源；禁止手工改生产 Schema |
| `backend/test/` | NestJS e2e / integration 测试 | 可能连接真实 PostgreSQL，执行前必须确认目标非生产库 |
| `frontend/tests/unit/` | 前端 Vitest 单元测试 | 覆盖纯逻辑、service、composable 和内容契约 |
| `tests/` | 跨端测试预留目录 | 当前没有跨端用例，不得声称已存在 Playwright 跨端测试 |
| `docker/`、`docker-compose*.yml` | 本地/生产容器、Caddy、备份与恢复 | 普通开发不得擅自改部署拓扑、端口暴露或生产配置 |
| `docs/development/`、`templates/` | 项目治理、流程、质量门禁和任务模板 | 不重复 PRD、API、数据库等已有详细文档 |

## 3. 修改前检查

1. 运行 `git status --short --branch`，识别并保留用户已有修改；不得用破坏性 Git 命令清理工作区。
2. 先读相关配置、现有实现、调用方、测试和文档，不根据文件名猜测行为。
3. 确认数据流：页面 → composable → service → API；请求 → controller → DTO → service → Prisma。
4. 修改共享类型、API、Schema 或工具函数前，搜索全部调用关系并评估 Public / Admin、双语与迁移影响。
5. 只在仓库配置支持的范围内执行命令。仓库没有独立的 lint / format 脚本，不得虚构命令或宣称已执行。

## 4. 执行原则

- 小型低风险任务直接完成并验证；普通功能主动补全可由仓库确定的信息，不反复询问。
- 能在同一轮完成的工作一次做完；只有实质歧义、不可逆风险、权限限制或无法安全继续时才请求用户介入。
- 已获得明确授权的操作不重复确认，也不得借授权扩大范围。
- 同一障碍连续两次仍无新进展时停止，直接说明卡点、已尝试内容、需要用户提供的信息和替代方案。
- 不修改无关代码、依赖、锁文件、业务配置、部署环境或用户文件。

## 5. 前端约定

- TypeScript 保持 strict；沿用仓库现有两空格缩进、单引号和无分号风格。
- 页面通过 composable/service 获取数据，组件不直接请求 API；service 负责 envelope、错误和 API/视图模型边界。
- Public 与 Admin 的渲染边界不得互换：`/admin/**` 保持 CSR。Access Token 只保存在内存，Refresh Token 只使用 HttpOnly Cookie；
  JWT 不得进入 SSR payload、URL、日志、localStorage、sessionStorage 或前端写入的 Cookie。
- 新 UI 优先复用 `components/ui`、`components/common` 和 `assets/css/tokens.css`；不在组件中重复硬编码设计令牌。
- 交互必须支持键盘、焦点管理、可见状态和 reduced motion；状态不能只靠颜色表达。
- 双语内容必须同时处理 `zh-CN` / `en-US` 及 `zh-CN` 回退；不得只更新一种语言的同构数据。

## 6. 后端、API 与数据约定

- 沿用 NestJS 模块结构。Controller 处理 HTTP/decorator，service 承担业务与事务，Prisma 访问集中在 service 或明确的数据层。
- 请求 DTO 必须独立校验；全局 `ValidationPipe` 已启用 whitelist、`forbidNonWhitelisted` 和 transform。前端校验只是 UX，不能替代后端校验。
- Admin Controller 必须同时使用 `JwtAuthGuard` 与 `AdminRoleGuard`；不得只依赖前端路由守卫。
- 保持统一响应 envelope、稳定错误码、分页参数和 locale 行为；API 变更同步更新 `docs/API.md`、类型、service 和测试。
- 内容写操作涉及多条记录时使用事务。Unique/FK 冲突映射到统一业务错误，不把 Prisma 原始异常直接暴露给客户端。
- 数据库结构只通过 `backend/prisma/schema.prisma` 和已提交 migration 管理；不直接改生产 Schema，不用 seed 代替 migration。
- 运行依赖数据库的测试前确认 `DATABASE_URL` 指向专用本地/测试库。不得对真实库、生产库或未知外部服务做破坏性测试。

## 7. 安全、隐私与数据保护

- 不读取、输出或提交真实 secret 值；只检查变量名和用途。不得在日志、错误、截图、命令回显或报告中泄露 `.env`、Token、Cookie、密码、私钥。
- 生产必需 secret 采用 fail-fast；生产禁用通配符 CORS，Swagger 只在非生产注册。不要削弱这些保护。
- 联系表单只保留必要信息，不存原始 IP；访客提交内容不得被后台改写。公共响应不得泄露未发布内容、内部字段或访客元数据。
- 不删除或清空数据库，不运行 `prisma migrate reset`、`db push` 取代 migration，不直接覆盖媒体目录。
- Schema 变化必须评估默认值、空值、已有数据回填、回滚和数据备份。不可逆迁移、生产部署、凭据变更、删除数据、Git commit/push 都需要用户明确要求。
- 本地 `docker-compose.yml` 中 PostgreSQL 仅绑定 `127.0.0.1` 是安全配置，必须保留；不要改回对外监听。

## 8. 经仓库配置验证的常用命令

在仓库根目录执行：

| 目的 | 命令 |
|---|---|
| 安装 workspace 依赖 | `pnpm install` |
| 启动前端 | `pnpm dev:frontend` 或 `pnpm --filter frontend dev` |
| 启动后端 | `pnpm dev:backend` 或 `pnpm --filter backend start:dev` |
| 前端类型检查 | `pnpm --filter frontend typecheck` |
| 后端类型检查 | `pnpm --filter backend typecheck` |
| 全部类型检查 | `pnpm typecheck` |
| 前端单测 | `pnpm --filter frontend test` |
| 后端单测 | `pnpm --filter backend test` |
| 全部单元测试 | `pnpm test` |
| 后端 e2e（确认测试数据库后） | `pnpm --filter backend test:e2e` |
| 前端构建 | `pnpm --filter frontend build` |
| 后端构建 | `pnpm --filter backend build` |
| 全部构建 | `pnpm build` |
| Prisma Schema 校验 | `pnpm --filter backend prisma:validate` |
| Prisma Client 生成 | `pnpm --filter backend prisma:generate` |
| 本地 PostgreSQL | `docker compose up -d postgres` |
| 备份保留策略单测 | `node --test docker/backup/retention.spec.mjs` |
| 差异空白检查 | `git diff --check` |

这些命令分别来自根、frontend、backend 的 `package.json`、现有测试配置和 README。生产迁移、恢复和部署命令只按
[发布与恢复文档](docs/development/README.md) 执行，不加入日常开发默认流程。

## 9. 质量门禁与完成标准

- 变更必须留在任务范围内，最终 `git diff` 不包含无关业务代码、环境文件、锁文件、数据库文件或用户修改覆盖。
- TypeScript 变更至少执行相关 `typecheck`；行为变更执行最小相关测试，必要时执行完整单测和生产构建。
- API、鉴权、权限、数据库、迁移、媒体上传或安全边界变更必须增加/更新对应回归测试，并审查兼容性。
- 未实际运行的检查标记为“未执行”，不适用的检查标记为“不适用”；不得把未执行写成通过。
- 完成前执行 `git diff --check`、检查完整差异，并单独检查未跟踪新文件的尾随空白与末尾换行。
  没有证据不宣称完成；任务未完全解决必须明确写“尚未解决”。
- 最终报告使用 [TASK-REPORT.md](templates/TASK-REPORT.md) 的字段，至少包含：目标、已完成、关键修改、实际验证、未执行检查、风险、最终 Git 状态。若需要用户操作，再按用户要求给出编号表格。

## 10. 规范索引

- [开发文档总索引](docs/development/README.md)
- [开发闭环](docs/development/WORKFLOW.md)
- [质量门禁](docs/development/QUALITY-GATES.md)
- [专业角色](docs/development/ROLES.md)
- [变更安全](docs/development/CHANGE-SAFETY.md)
- [开发任务模板](templates/DEVELOPMENT-TASK.md)
- [代码审查模板](templates/CODE-REVIEW.md)
- [交付报告模板](templates/TASK-REPORT.md)

## 附：源码历史规则编号兼容

源码注释可能仍引用旧 AGENTS 编号。含义按以下新位置解释：§5/§11/§18/§20/§29/§37/§38/§44/§45/§51/§63 对应本文件第 5–6 节及
[QUALITY-GATES.md](docs/development/QUALITY-GATES.md)；§8/§9 对应第 1、5 节；§23/§24/§25/§27/§28/§39/§59/§60 对应第 6–7 节。
修改相邻代码时，如旧编号造成歧义，可顺手更新为该规则的实际文档章节名。
