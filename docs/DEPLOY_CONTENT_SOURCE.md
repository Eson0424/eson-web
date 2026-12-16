# Unified Content Source Deployment Preparation

Prepared: 2026-11-16

## Release scope

- Knowledge Base content version: `ae32501f722be115`
- Public articles: 5 logical articles, 10 translated records
- Public projects: 3
- Public labs: 1
- Experiences: 6 per locale
- Database migration: none
- Production deployment: **RELEASED 2026-11-16T05:17:53Z**
- Rollback tag: `pre-unified-content-20261116`
- Source snapshot: `/root/eson-release-snapshots/eson-web-pre-unified-content-20261116T051412Z.tar.gz`

This release changes both frontend and backend images:

- Frontend adds public article content, `content-version.json`, article date formatting and the unified Admin page.
- Backend adds the read-only Knowledge Base content module and routes existing Public content endpoints to the generated public snapshot.

## Preconditions

1. Complete local typecheck, unit, e2e and production build.
2. Save a source snapshot under `/root/eson-release-snapshots/`.
3. Tag the current frontend and backend images with a rollback tag.
4. Confirm production environment secrets remain in `/etc/eson-web/eson-web.production.env` and never enter the release archive.
5. Confirm no Prisma migration is pending.

## Build and rollout

Build both images from a fresh extracted release directory:

```bash
sudo docker build -f docker/frontend.prod.Dockerfile -t eson-web-frontend:content-ae32501f722be115 .
sudo docker build -f docker/backend.prod.Dockerfile -t eson-web-backend:content-ae32501f722be115 .
```

After replacing `/opt/eson-web` with the fresh source and setting the image tags:

```bash
sudo IMAGE_TAG=content-ae32501f722be115 \
  docker compose \
  --env-file /etc/eson-web/eson-web.production.env \
  -f /opt/eson-web/docker-compose.prod.yml \
  up -d --no-build frontend backend
```

## Required smoke tests

- `/writing` returns 200 and lists 5 articles.
- All five `/writing/:slug` routes return 200.
- `/api/v1/writing` returns 5 published public articles.
- `/sitemap.xml` contains public article URLs and `x-content-version: ae32501f722be115`.
- `/content-version.json` returns `ae32501f722be115`.
- Authenticated `/api/v1/admin/knowledge-content/meta` returns the same version and `mode: read-only`.
- `/admin/content-source` displays the same 10 bilingual article records.
- `/admin/writing` redirects to `/admin/content-source?kind=writing`. **(superseded — see note below)**
- Database-only article edits do not affect Public API content.
- All four production containers remain healthy.

> **Superseded after the legacy CMS retirement.** The `/admin/writing` redirect was
> implemented by `frontend/app/middleware/admin-content-legacy.ts`, which has since been
> deleted together with the legacy Admin content pages
> (`pages/admin/work|lab|writing|experience/**`) and the legacy Admin content CRUD
> endpoints (`/api/v1/admin/works|labs|writings|experiences`, now plain 404).
> `/admin/writing` no longer resolves; use `/admin/content-source?kind=writing`.
> There is also no longer any database-side article editing path at all — the
> PostgreSQL content tables are not read by Public and have no Admin write endpoint.

## Rollback

Restore the saved frontend and backend image tags with Compose and restart only the
application containers. Restore `/opt/eson-web` from the source snapshot if the
source tree must also be reverted.

No database rollback is required because this release performs no migration.

## Actual release record

```text
Content version      ae32501f722be115
Frontend image       eson-web-frontend:content-ae32501f722be115
Frontend digest      sha256:58523c74d31a7d948468b2b9bb69492d940fd58164538a49d31443ff88b1a022
Backend image        eson-web-backend:content-ae32501f722be115
Backend digest       sha256:201d105f0aad99079e14d3448223819d4f67085aca8c3b47ff953947e426b13b
Public routes        48 / 48 viewport checks passed
Health               frontend, backend, postgres and caddy healthy
```
