<script setup lang="ts">
import type { WritingContentBlock } from '~/types/writing'
import { formatDisplayDate } from '~/utils/date-display'
import { toCoverImage } from '~/utils/cover'
import { createBreadcrumbSchema } from '~/utils/structured-data'

const route = useRoute()
const { t, locale } = useI18n()
const runtimeConfig = useRuntimeConfig()
const slug = computed(() => String(route.params.slug ?? ''))
const writingData = useWritingDetail(slug)
await writingData
const { article, notFound } = writingData
const { previous, next, related } = useWritingNavigation(slug)

if (notFound.value) {
  throw createError({ statusCode: 404, statusMessage: t('writing.notFoundTitle'), message: t('writing.notFoundMessage'), fatal: true })
}

const detail = article.value
if (!detail) {
  throw createError({ statusCode: 500, statusMessage: t('states.errorWriting'), message: t('states.errorHint'), fatal: true })
}

const canonicalUrl = computed(() => new URL(`/writing/${detail.slug}`, runtimeConfig.public.siteUrl).toString())
const pageTitle = computed(() => detail.seoTitle ?? `${detail.title} — ESON`)
const pageDescription = computed(() => detail.seoDescription ?? detail.excerpt)
const image = computed(() => toCoverImage(detail.cover, { apiBase: runtimeConfig.public.apiBase, altFallback: detail.title }))
const toc = computed(() => detail.content
  .filter((block): block is Extract<WritingContentBlock, { kind: 'heading' }> => block.kind === 'heading')
  .map((block) => ({ id: block.id, text: block.text, level: block.level })))
const readingProgress = ref(0)

function updateReadingProgress() {
  const body = document.querySelector<HTMLElement>('[data-article-body]')
  if (!body) return
  const total = Math.max(body.offsetHeight - window.innerHeight + 160, 1)
  readingProgress.value = Math.min(100, Math.max(0, ((window.scrollY - body.offsetTop + 120) / total) * 100))
}

onMounted(() => {
  updateReadingProgress()
  window.addEventListener('scroll', updateReadingProgress, { passive: true })
  window.addEventListener('resize', updateReadingProgress)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', updateReadingProgress)
  window.removeEventListener('resize', updateReadingProgress)
})

const articleSchema = computed(() => ({
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: detail.title,
  description: pageDescription.value,
  inLanguage: locale.value,
  url: canonicalUrl.value,
  mainEntityOfPage: { '@type': 'WebPage', '@id': canonicalUrl.value },
  author: { '@id': new URL('/#person', runtimeConfig.public.siteUrl).toString() },
  publisher: { '@id': new URL('/#person', runtimeConfig.public.siteUrl).toString() },
  ...(detail.publishedAt ? { datePublished: detail.publishedAt } : {}),
  ...(image.value ? { image: [image.value.src] } : {}),
  ...(detail.categories[0] ? { articleSection: detail.categories[0] } : {}),
  ...(detail.tags.length ? { keywords: detail.tags } : {}),
}))
const breadcrumbSchema = computed(() => createBreadcrumbSchema(runtimeConfig.public.siteUrl, [
  { name: t('nav.home'), path: '/' },
  { name: t('portfolio.writing.title'), path: '/writing' },
  { name: detail.title, path: `/writing/${detail.slug}` },
]))

useSeoMeta({
  title: () => pageTitle.value,
  description: () => pageDescription.value,
  ogTitle: () => pageTitle.value,
  ogDescription: () => pageDescription.value,
  ogType: 'article',
  ogUrl: () => canonicalUrl.value,
  twitterCard: 'summary_large_image',
  twitterTitle: () => pageTitle.value,
  twitterDescription: () => pageDescription.value,
})

useHead(() => ({
  link: [{ href: canonicalUrl.value, rel: 'canonical' }],
  meta: [
    ...(detail.publishedAt ? [{ property: 'article:published_time', content: detail.publishedAt }] : []),
    ...(detail.categories[0] ? [{ property: 'article:section', content: detail.categories[0] }] : []),
    ...detail.tags.map((tag) => ({ property: 'article:tag', content: tag })),
    ...(image.value ? [{ key: 'og:image', property: 'og:image', content: image.value.src }, { key: 'twitter:image', name: 'twitter:image', content: image.value.src }] : []),
  ],
  script: [
    { type: 'application/ld+json', innerHTML: JSON.stringify(articleSchema.value) },
    { type: 'application/ld+json', innerHTML: JSON.stringify(breadcrumbSchema.value) },
  ],
}))
</script>

<template>
  <article class="site-article">
    <div class="site-reading-progress" aria-hidden="true"><span :style="{ width: `${readingProgress}%` }" /></div>
    <header>
      <nav class="site-article__topline" :aria-label="t('writing.articleNavigationLabel')">
        <NuxtLink class="site-lab-preview__link" to="/writing">{{ t('portfolio.writing.kicker') }} ↗</NuxtLink>
        <span>{{ formatDisplayDate(detail.publishedAt) }} · {{ t('writing.readingTime', { minutes: detail.readingTimeMinutes }) }}</span>
      </nav>
      <p class="site-kicker mt-10">{{ detail.categories.join(' · ') }}</p>
      <h1>{{ detail.title }}</h1>
      <p class="site-copy">{{ detail.excerpt }}</p>
      <div v-if="image" class="site-article__cover">
        <img :src="image.src" :alt="image.alt" fetchpriority="high" loading="eager">
      </div>
      <nav v-if="toc.length" class="site-article__toc" :aria-label="t('writing.articleContent')">
        <p class="site-section-label">{{ t('writing.articleContent') }}</p>
        <a v-for="item in toc" :key="item.id" :class="item.level === 3 ? 'site-article__toc-link site-article__toc-link--nested' : 'site-article__toc-link'" :href="`#${item.id}`">
          {{ item.text }}
        </a>
      </nav>
    </header>

    <div data-article-body class="site-article__body">
      <template v-for="block in detail.content" :key="block.id">
        <component :is="`h${block.level}`" v-if="block.kind === 'heading'" :id="block.id">
          {{ block.text }}
        </component>
        <p v-else-if="block.kind === 'paragraph'"><WritingInlineText :text="block.text" /></p>
        <ol v-else-if="block.kind === 'list' && block.ordered">
          <li v-for="item in block.items" :key="item"><WritingInlineText :text="item" /></li>
        </ol>
        <ul v-else-if="block.kind === 'list'">
          <li v-for="item in block.items" :key="item"><WritingInlineText :text="item" /></li>
        </ul>
        <blockquote v-else-if="block.kind === 'quote'">
          <p>{{ block.text }}</p>
          <footer v-if="block.attribution">{{ block.attribution }}</footer>
        </blockquote>
        <figure v-else-if="block.kind === 'code'" class="site-article__code">
          <figcaption v-if="block.language">{{ block.language }}</figcaption>
          <pre><code>{{ block.code }}</code></pre>
        </figure>
      </template>
    </div>

    <footer class="site-article__footer">
      <div class="site-article__tags"><span v-for="tag in detail.tags" :key="tag">{{ tag }}</span></div>
      <nav class="site-writing-navigation" :aria-label="t('writing.articleNavigationLabel')">
        <NuxtLink v-if="previous" :to="`/writing/${previous.slug}`">← {{ previous.title }}</NuxtLink>
        <NuxtLink v-if="next" :to="`/writing/${next.slug}`">{{ next.title }} →</NuxtLink>
      </nav>
      <section v-if="related.length" class="site-writing-related">
        <h2>{{ t('writing.relatedWriting') }}</h2>
        <ul><li v-for="item in related" :key="item.id"><NuxtLink :to="`/writing/${item.slug}`">{{ item.title }} ↗</NuxtLink></li></ul>
      </section>
    </footer>
  </article>
</template>
