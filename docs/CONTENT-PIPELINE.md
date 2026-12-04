# ESON Content Pipeline

Admin、网站和小程序的业务内容由 `E:\Projects\Codex\Eson\ESON-Knowledge-Base` 统一生成。Knowledge Base 是唯一可编辑内容事实源。

## 数据流

```text
ESON Knowledge Base
  -> validation
  -> public snapshot
     -> frontend/app/data/content.generated.ts
     -> Public pages / Public API / sitemap
     -> MiniProgram data
  -> management snapshot
     -> backend/src/content/knowledge-content.generated.ts
     -> JWT + ADMIN protected Admin API
     -> /admin/content-source
```

Public 的 Work、Lab、Writing、Experience、About、Home 和 Contact 只读取 `published + public`。Public API 与网页使用同一生成版本，不再查询 PostgreSQL 内容表。

Admin 通过 `GET /api/v1/admin/knowledge-content/*` 读取完整管理快照，包括真实 `draft / published / archived` 和 `public / internal / restricted` 状态。当前没有安全的 Knowledge Base 写入通道，因此 Admin 是只读入口；旧 Work / Lab / Writing / Experience 管理路由会跳转到统一内容源页面。

PostgreSQL 内容表、旧 Admin API 和上传媒体仍作为迁移历史与运维数据保留，不再决定 Public 内容。

当前基线（2026-11-16）：

```text
contentVersion ae32501f722be115
3 public Projects / 1 public Lab / 5 public Writings / 6 Experiences（每个 locale）
Admin、网站、Public API 与小程序显示同一个 contentVersion
sitemap.xml、页面结构化数据和 Public API 读取同一个公开快照
```

## 本地更新

```powershell
cd E:\Projects\Codex\Eson\ESON-Knowledge-Base
pnpm content:sync
cd E:\Projects\Codex\Eson\Website\Eson_Web
pnpm typecheck
pnpm test
pnpm build
```

不要手动编辑生成文件。生成内容结构版本为 `1.0.0`，内容版本由全部规范化源记录计算。Meta 同时记录 `contentVersion`、`generatedAt`、`sourceCommit`、`sourceDirty` 和 `schemaVersion`。

## 生产内容来源

- Knowledge Base：唯一事实源。
- Admin：读取部署镜像内的完整管理快照。
- Website：读取同一版本的公开快照。
- Public API：读取同一版本的公开快照。
- MiniProgram：读取同一版本生成的静态数据。
- PostgreSQL 内容表：历史迁移数据，不是权威来源。

Admin 与网站分别通过 `GET /api/v1/admin/knowledge-content/meta` 和 `GET /content-version.json` 暴露版本，Admin 页面会显示两者是否一致。

## 失败保护

构建会先完成完整校验，再通过同目录临时文件替换目标。ID、字段、链接或资源错误会让命令以非零状态退出，现有公开数据保持不变。

本地同步、Nuxt 构建和线上发布是三个独立步骤。本仓库不改动生产环境，也不执行 Git push。
