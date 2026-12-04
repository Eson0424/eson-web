# Eson_Web 开发文档索引

本目录只维护项目开发治理信息。产品、设计、架构、API 与数据库的权威内容继续保留在各自专题文档中。

## 1. 开发治理

| 主题 | 文档 | 用途 |
|---|---|---|
| 项目规则入口 | [AGENTS.md](../../AGENTS.md) | Codex 每次工作必须优先读取的项目边界、约定与授权规则 |
| 开发闭环 | [WORKFLOW.md](WORKFLOW.md) | 从需求理解到交付的标准流程 |
| 质量门禁 | [QUALITY-GATES.md](QUALITY-GATES.md) | 类型检查、测试、构建、API 与数据库验证标准 |
| 专业角色 | [ROLES.md](ROLES.md) | 可复用的角色职责、输入、输出和边界 |
| 变更安全 | [CHANGE-SAFETY.md](CHANGE-SAFETY.md) | 工作区、凭据、数据库和高风险操作保护 |
| 开发任务模板 | [DEVELOPMENT-TASK.md](../../templates/DEVELOPMENT-TASK.md) | 可直接复制的任务定义 |
| 代码审查模板 | [CODE-REVIEW.md](../../templates/CODE-REVIEW.md) | 独立审查结构与证据要求 |
| 交付报告模板 | [TASK-REPORT.md](../../templates/TASK-REPORT.md) | 标准完成报告 |

## 2. 产品、设计与架构

| 主题 | 实际文档 | 说明 |
|---|---|---|
| 产品需求 | [PRD.md](../PRD.md) | 定位、用户、信息架构、页面范围、验收与 V1 边界 |
| 现有视觉与交互文档 | [DESIGN.md](../DESIGN.md) | 项目已有视觉记录；本次全新设计以 DESIGN-BRIEF.md 为准，不继承其视觉方案 |
| 全新个人网站 UI/UX Design Brief | [DESIGN-BRIEF.md](../DESIGN-BRIEF.md) | 内容事实与信息架构依据；视觉章节以重构规范为准 |
| 前端重构开发规范（Dark Aurora） | [FRONTEND-REBUILD-SPEC.md](FRONTEND-REBUILD-SPEC.md) | 6 份高保真稿的视觉基线、缺失页面清单、目录与质量门禁 |
| 系统架构 | [ARCHITECTURE.md](../ARCHITECTURE.md) | 前端、后端、模块边界、认证、部署、测试与安全架构 |
| 前端目录 | [ARCHITECTURE.md §5–11](../ARCHITECTURE.md#5-frontend-architecture) | Nuxt 分层、组件、状态、i18n 与渲染策略 |
| 后端目录 | [ARCHITECTURE.md §12–18](../ARCHITECTURE.md#12-backend-architecture) | NestJS 模块、Public/Admin 边界与 API |

## 3. 环境、安装与命令

| 主题 | 实际来源 | 说明 |
|---|---|---|
| 项目启动与运行 | [README.md](../../README.md) | Node/pnpm 要求、前后端启动、Docker 与常用流程 |
| 环境变量键名 | [.env.example](../../.env.example) | 模板只提供键名、示例和用途；真实 `.env` 不得提交或展示 |
| 根命令 | [package.json](../../package.json) | workspace 安装、开发、构建、类型检查和测试入口 |
| 前端命令 | [frontend/package.json](../../frontend/package.json) | Nuxt dev/build/typecheck/test |
| 后端命令 | [backend/package.json](../../backend/package.json) | Nest start/build/typecheck/test/e2e 与 Prisma |
| 架构中的环境规则 | [ARCHITECTURE.md §39–42](../ARCHITECTURE.md#39-security-architecture) | 安全、环境配置、配置规则与开发环境 |

当前仓库没有独立 lint、format 或自动格式化脚本。不要自行发明命令，也不要把“未配置/未执行”报告成通过。

## 4. API、数据库与安全

| 主题 | 实际文档 | 说明 |
|---|---|---|
| API Contract | [API.md](../API.md) | 版本、认证、envelope、错误码、端点、DTO、校验与兼容规则 |
| API 安全 | [API.md §37–39](../API.md#37-api-security) | API security、mass assignment、Public 数据策略 |
| 数据库模型 | [DATABASE.md](../DATABASE.md) | 实体、关系、约束、索引、迁移、事务和可见性 |
| 数据库迁移与生产初始化 | [DATABASE.md §72–75](../DATABASE.md#72-database-migration) | migration、生产部署、seed 与 Admin bootstrap |
| 数据库安全 | [DATABASE.md §80](../DATABASE.md#80-database-security) | 连接串、权限与生产数据库边界 |
| 媒体与访问边界 | [ARCHITECTURE.md §28](../ARCHITECTURE.md#28-media-architecture) | Storage 抽象、本地存储、上传校验与生产卷 |
| 常见安全风险 | [ARCHITECTURE.md §39](../ARCHITECTURE.md#39-security-architecture) | 认证、授权、CSRF、注入与 Admin 路由保护 |

## 5. 测试与质量

| 主题 | 实际来源 | 说明 |
|---|---|---|
| 测试目录 | [tests/README.md](../../tests/README.md) | 单元测试与 e2e 的目录边界 |
| 测试架构 | [ARCHITECTURE.md §48–49](../ARCHITECTURE.md#48-testing-architecture) | 测试层级与关键流程 |
| 前端测试 | [frontend/vitest.config.ts](../../frontend/vitest.config.ts) | `frontend/tests/**/*.spec.ts` |
| 后端单测 | [backend/vitest.config.ts](../../backend/vitest.config.ts) | `backend/src/**/*.spec.ts` |
| 后端 e2e | [backend/vitest.config.e2e.ts](../../backend/vitest.config.e2e.ts) | 使用真实 PostgreSQL，顺序执行 |
| 质量门禁 | [QUALITY-GATES.md](QUALITY-GATES.md) | 完成定义、执行矩阵与证据格式 |

后端 e2e 会访问 `DATABASE_URL` 指向的 PostgreSQL。执行前必须确认它是专用本地/测试库，绝不能指向生产或来源不明数据库。

## 6. 发布、备份与恢复

| 主题 | 实际文档 | 说明 |
|---|---|---|
| 版本部署 Runbook | [DEPLOY_V1.2.0.md](../DEPLOY_V1.2.0.md) | 生产前检查、构建、迁移、Smoke Test、回滚与完成标准 |
| 备份与灾难恢复 | [RECOVERY.md](../RECOVERY.md) | 数据库/媒体备份、校验、隔离恢复、保留策略与 DR 清单 |
| 生产部署架构 | [ARCHITECTURE.md §43–45](../ARCHITECTURE.md#43-docker-architecture) | Docker、Caddy HTTPS、生产环境与卷 |
| 备份脚本说明 | [docker/backup/README.md](../../docker/backup/README.md) | 脚本调用方式、空媒体集与自动调度边界 |

生产部署、真实数据库迁移、恢复、凭据变更与对外发布不属于普通文档或功能开发，必须获得用户明确授权。

## 7. 使用顺序

1. 先读根 [AGENTS.md](../../AGENTS.md)。
2. 按任务读取 [WORKFLOW.md](WORKFLOW.md)、[QUALITY-GATES.md](QUALITY-GATES.md) 与 [CHANGE-SAFETY.md](CHANGE-SAFETY.md)。
3. 只加载与任务相关的专题文档和源码，避免重复读取全仓库。
4. 完成后用 [TASK-REPORT.md](../../templates/TASK-REPORT.md) 汇总证据。
