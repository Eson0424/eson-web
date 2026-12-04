# Eson_Web 质量门禁

门禁按变更风险选择，不要求每次文档修改都运行全量测试。任何检查都只能以实际执行结果为准。

## 1. 结果状态

| 状态 | 定义 |
|---|---|
| `通过` | 命令实际执行，退出码为 0，关键断言成立 |
| `失败` | 命令实际执行但返回非零、断言失败或发现阻断问题 |
| `未执行` | 因环境、授权、时间或风险未运行，必须写原因 |
| `不适用` | 仓库无该能力，或变更类型与检查无直接关系 |

禁止把“看起来没问题”“之前通过过”或“CI 应该会跑”写成当前变更的 `通过`。

## 2. 基线门禁

| 检查 | 要求 | 证据 |
|---|---|---|
| Git 状态 | 开始与结束均检查；识别用户原有修改 | `git status --short --branch` |
| 变更范围 | 只包含任务相关文件；不夹带构建产物、`.env`、数据库文件、备份或缓存 | 完整 `git diff --stat` / `git diff` |
| 空白与冲突 | `git diff --check` 成功，无冲突标记；未跟踪新文件另行检查尾随空白与末尾换行 | 命令退出码、差异输出和文件检查结果 |
| 文件引用 | 新增/修改文档中的相对链接和路径真实存在 | 自动扫描或逐项核对结果 |

## 3. 格式、静态检查与类型

| 检查 | 命令/状态 | 执行条件 |
|---|---|---|
| 自动格式化 | 仓库未配置脚本：`不适用` | 不运行不存在的格式化命令 |
| Lint | 仓库未配置脚本：`不适用` | 保持现有风格，人工审查差异 |
| 前端类型 | `pnpm --filter frontend typecheck` | Vue/TS/composable/service/type 变更 |
| 后端类型 | `pnpm --filter backend typecheck` | NestJS/TS/DTO/Prisma 类型变更 |
| 全量类型 | `pnpm typecheck` | 跨端共享契约或发布前检查 |
| Prisma Schema | `pnpm --filter backend prisma:validate` | `schema.prisma`、migration 或 Prisma 配置变更 |
| Prisma Client | `pnpm --filter backend prisma:generate` | Schema 变更且需要刷新生成类型时 |

没有独立 lint/format 命令不等于代码风格不受约束。必须保持现有缩进、引号、命名、模块导出和目录组织。

## 4. 测试门禁

| 范围 | 命令 | 要求 |
|---|---|---|
| 前端单测 | `pnpm --filter frontend test` | service、composable、utils、i18n、内容契约或组件逻辑变更 |
| 后端单测 | `pnpm --filter backend test` | controller/service/DTO/guard/媒体逻辑变更 |
| 全部单测 | `pnpm test` | 跨端或发布前完整验证 |
| 后端 e2e | `pnpm --filter backend test:e2e` | API、鉴权、数据库、媒体或关键流程变更 |
| 备份保留策略 | `node --test docker/backup/retention.spec.mjs` | 备份或保留策略变更 |

后端 e2e 使用真实 PostgreSQL。执行前必须确认：

- `DATABASE_URL` 指向专用本地/测试库，不是生产库或来源不明的数据库。
- 测试写入和清理不会破坏用户需要保留的数据。
- 测试过程不会连接真实邮件、支付、对象存储或其他外部服务。

无法安全确认时，标记 e2e 为 `未执行（数据库目标不安全/未确认）`，不得冒险执行。

## 5. 构建门禁

| 范围 | 命令 | 要求 |
|---|---|---|
| 前端 | `pnpm --filter frontend build` | Nuxt 配置、路由、SSR、构建期依赖或发布前变更 |
| 后端 | `pnpm --filter backend build` | NestJS 编译、启动入口、生产路径或发布前变更 |
| 全量 | `pnpm build` | 跨端发布候选或影响 workspace 的变更 |

构建成功只证明可构建，不证明运行时行为、数据库或部署配置正确。

## 6. API、鉴权与权限

涉及 API 的变更必须审查：

- 路径、HTTP 方法、请求字段、响应结构、分页/locale 参数和错误码是否兼容。
- DTO 是否有独立服务端校验；未知字段是否仍被全局 ValidationPipe 拒绝。
- Admin Controller 是否同时受 `JwtAuthGuard` 与 `AdminRoleGuard` 保护。
- Refresh Token 是否仍仅通过 HttpOnly Cookie，敏感字段是否可能进入响应、SSR payload 或日志。
- Public 响应是否只包含已发布且允许公开的数据，是否泄露 IP、userAgent、草稿或内部映射。
- 前端 service 的解包、错误处理和视图模型是否同步更新。
- `docs/API.md` 是否与实现一致。

## 7. 数据库与迁移

涉及 Prisma/Schema 的变更必须审查：

| 项目 | 检查 |
|---|---|
| Schema | 类型、默认值、必填/可空、唯一约束、外键、索引命名 |
| 数据兼容 | 已有行能否顺利升级；是否需要回填；旧代码在滚动部署期间是否可运行 |
| Migration | 是否只通过 migration 变更；是否包含危险锁表、长时间重写或不可逆删除 |
| 事务 | 多表写入、内容与关系同步是否在同一事务内 |
| Seed | seed 是否只用于开发/QA；生产是否明确禁止 seed |
| 回滚 | 是否可以先备份；代码回滚与数据回滚是否分别可行 |
| E2E | 是否在安全的测试数据库实际验证关键读写和约束 |

禁止用 `prisma db push`、手工 SQL 或运行中的生产 Schema 修改代替版本化 migration。

## 8. 前端、内容与可访问性

- 检查 Public SSR 与 Admin CSR 边界是否改变。
- 检查 `zh-CN` / `en-US` 翻译键、类型和 `zh-CN` 回退是否一致。
- 检查 loading / empty / error 状态，不只验证成功路径。
- 检查键盘焦点、语义标签、alt 文本、状态文字和 reduced motion。
- 视觉值优先使用 Design Tokens；测试失败时不得降低断言掩盖布局回归。
- 不展示未经确认的社交账号、业务结果、在线状态或个人信息。

## 9. 文档与发布

- 行为、命令、环境变量、API 或 Schema 变化时同步更新相关文档。
- 文档中的相对链接必须真实存在；不保留指向未来文件的“待创建”链接。
- 发布相关变更必须参考 `docs/DEPLOY_V1.2.0.md`，并且 Smoke Test、迁移回滚和备份要求不能用单元测试替代。
- 只有所有发布阻断项实际通过后才能标记完成；生产部署与推送仍需明确授权。

## 10. 按变更选择门禁

| 变更类型 | 最低验证 |
|---|---|
| 纯文档/模板 | 链接/引用检查、规则冲突检查、`git diff --check` |
| 前端纯展示 | 前端 typecheck、相关单测；构建按影响选择 |
| 前端数据/状态 | 前端 typecheck、相关单测，必要时后端契约测试 |
| 后端逻辑 | 后端 typecheck、相关单测；API/DB 变更加 e2e |
| API/鉴权 | 前后端 typecheck、相关单测与 e2e、契约审查、文档更新 |
| Prisma/Schema | Prisma validate、后端 typecheck、相关测试、安全环境 e2e、迁移评审 |
| 发布/容器/部署 | 构建、Docker Compose 配置校验、发布 Runbook、Smoke Test/回滚方案 |

## 11. 完成前审查

最终至少确认：

- [ ] 原始需求已实现，未偷偷降低范围。
- [ ] 完整差异无无关修改，用户已有改动仍在。
- [ ] `git diff --check` 已执行，且未跟踪新文件已另行检查空白和末尾换行。
- [ ] 所有声称通过的检查都有当前轮次证据。
- [ ] 未执行与不适用项已明确列出。
- [ ] 已知风险、阻塞项和下一步已写入交付报告。
