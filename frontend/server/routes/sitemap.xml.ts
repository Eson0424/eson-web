import { setHeader } from 'h3'
import {
  CONTENT_GENERATED_META,
  WEBSITE_CONTENT,
} from '../../app/data/content.generated'

/**
 * /sitemap.xml（Nitro server route，不引入 @nuxtjs/sitemap 依赖）。
 *
 * 内容：
 * - 固定公开路由（含 /experience、/contact，它们在 no_prefix 下没有语言前缀）
 * - 已发布内容的详情页（Work / Lab / Writing），slug 来自 Knowledge Base 生成快照
 *
 * 明确排除：/admin/**、/design-system、任何 localhost 地址。
 * 生成快照只包含 Knowledge Base 中 published + public 的内容，因此这里不再请求数据库 API。
 */
const STATIC_PATHS = ['/', '/work', '/lab', '/writing', '/experience', '/about', '/contact']

interface SitemapEntry {
  path: string
  lastmod?: string
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

/** ISO 时间只保留日期部分（W3C datetime 允许 date 形式） */
function toLastmod(value: string | undefined): string | undefined {
  if (!value || value.length < 10) {
    return undefined
  }

  return value.slice(0, 10)
}

function generatedContentEntries(): SitemapEntry[] {
  const content = WEBSITE_CONTENT['zh-CN']

  return [
    ...content.projects.map((item) => ({
      path: `/work/${item.slug}`,
      lastmod: toLastmod(item.publishedAt),
    })),
    ...content.labs.map((item) => ({
      path: `/lab/${item.slug}`,
      lastmod: toLastmod(item.publishedAt),
    })),
    ...content.writing.map((item) => ({
      path: `/writing/${item.slug}`,
      lastmod: toLastmod(item.publishedAt),
    })),
  ]
}

export default defineEventHandler((event) => {
  const config = useRuntimeConfig(event)
  const siteUrl = String(config.public.siteUrl ?? '').replace(/\/+$/, '')

  const entries: SitemapEntry[] = [
    ...STATIC_PATHS.map((path) => ({ path })),
    ...generatedContentEntries(),
  ]

  // 同一路径只出现一次（内容 API 与固定路由理论上不会重叠，这里做一次防御）
  const seen = new Set<string>()
  const unique = entries.filter((entry) => {
    if (seen.has(entry.path)) {
      return false
    }

    seen.add(entry.path)

    return true
  })

  const urls = unique
    .map((entry) =>
      [
        '  <url>',
        `    <loc>${escapeXml(`${siteUrl}${entry.path === '/' ? '/' : entry.path}`)}</loc>`,
        ...(entry.lastmod ? [`    <lastmod>${entry.lastmod}</lastmod>`] : []),
        '  </url>',
      ].join('\n'),
    )
    .join('\n')

  setHeader(event, 'content-type', 'application/xml; charset=utf-8')
  setHeader(event, 'cache-control', 'public, max-age=600')
  setHeader(event, 'x-content-version', CONTENT_GENERATED_META.contentVersion)

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`
})
