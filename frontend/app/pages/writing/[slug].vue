<script setup lang="ts">
import type { WritingContentBlock, WritingDetail } from '~/types/writing'
import { toCoverImage } from '~/utils/cover'
import { formatDisplayDate } from '~/utils/date-display'
import { createBreadcrumbSchema } from '~/utils/structured-data'

definePageMeta({
  key: (route) => route.fullPath,
})

const route = useRoute()
const { t, locale } = useI18n()
const runtimeConfig = useRuntimeConfig()
const slug = computed(() => String(route.params.slug ?? ''))
const writingData = useWritingDetail(slug)
await writingData
const { article, notFound } = writingData
const { previous, next, related } = useWritingNavigation(slug)

if (notFound.value) {
  throw createError({
    statusCode: 404,
    statusMessage: t('writing.notFoundTitle'),
    message: t('writing.notFoundMessage'),
    fatal: true,
  })
}

const detail = computed(() => article.value as WritingDetail)

if (!article.value) {
  throw createError({
    statusCode: 500,
    statusMessage: t('states.errorWriting'),
    message: t('states.errorHint'),
    fatal: true,
  })
}

const canonicalUrl = computed(() =>
  new URL(`/writing/${detail.value?.slug ?? ''}`, runtimeConfig.public.siteUrl).toString(),
)
const pageTitle = computed(() => detail.value?.seoTitle ?? `${detail.value?.title ?? ''} — ESON`)
const description = computed(() => detail.value?.seoDescription ?? detail.value?.excerpt ?? '')
const image = computed(() =>
  toCoverImage(detail.value?.cover, {
    apiBase: runtimeConfig.public.apiBase,
    altFallback: detail.value?.title ?? '',
  }),
)
const toc = computed(() =>
  (detail.value?.content ?? [])
    .filter((block): block is Extract<WritingContentBlock, { kind: 'heading' }> => block.kind === 'heading')
    .map((block) => ({ id: block.id, text: block.text, level: block.level })),
)

const readingProgress = ref(0)

function updateReadingProgress() {
  const body = document.querySelector<HTMLElement>('[data-article-body]')
  if (!body) return

  const total = Math.max(body.offsetHeight - window.innerHeight + 160, 1)
  readingProgress.value = Math.min(
    100,
    Math.max(0, ((window.scrollY - body.offsetTop + 120) / total) * 100),
  )
}

onMounted(() => {
  updateReadingProgress()
  window.addEventListener('scroll', updateReadingProgress, { passive: true })
  window.addEventListener('resize', updateReadingProgress)
})

watch(slug, () => {
  if (!import.meta.client) return
  requestAnimationFrame(updateReadingProgress)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', updateReadingProgress)
  window.removeEventListener('resize', updateReadingProgress)
})

const articleSchema = computed(() => ({
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: detail.value?.title ?? '',
  description: description.value,
  inLanguage: locale.value,
  url: canonicalUrl.value,
  mainEntityOfPage: { '@type': 'WebPage', '@id': canonicalUrl.value },
  author: { '@id': new URL('/#person', runtimeConfig.public.siteUrl).toString() },
  publisher: { '@id': new URL('/#person', runtimeConfig.public.siteUrl).toString() },
  ...(detail.value?.publishedAt ? { datePublished: detail.value.publishedAt } : {}),
  ...(image.value ? { image: [image.value.src] } : {}),
  ...(detail.value?.categories[0] ? { articleSection: detail.value.categories[0] } : {}),
  ...(detail.value?.tags.length ? { keywords: detail.value.tags } : {}),
}))
const breadcrumbSchema = computed(() =>
  createBreadcrumbSchema(runtimeConfig.public.siteUrl, [
    { name: t('nav.home'), path: '/' },
    { name: t('writing.pageTitle'), path: '/writing' },
    { name: detail.value?.title ?? '', path: `/writing/${detail.value?.slug ?? ''}` },
  ]),
)

useSeoMeta({
  title: () => pageTitle.value,
  description: () => description.value,
  ogTitle: () => pageTitle.value,
  ogDescription: () => description.value,
  ogType: 'article',
  ogUrl: () => canonicalUrl.value,
  twitterCard: 'summary_large_image',
  twitterTitle: () => pageTitle.value,
  twitterDescription: () => description.value,
})

useHead(() => ({
  link: [{ href: canonicalUrl.value, rel: 'canonical' }],
  meta: [
    ...(detail.value?.publishedAt
      ? [{ property: 'article:published_time', content: detail.value.publishedAt }]
      : []),
    ...(detail.value?.categories[0]
      ? [{ property: 'article:section', content: detail.value.categories[0] }]
      : []),
    ...(detail.value?.tags ?? []).map((tag) => ({ property: 'article:tag', content: tag })),
    ...(image.value
      ? [
          { key: 'og:image', property: 'og:image', content: image.value.src },
          { key: 'twitter:image', name: 'twitter:image', content: image.value.src },
        ]
      : []),
  ],
  script: [
    { type: 'application/ld+json', innerHTML: JSON.stringify(articleSchema.value) },
    { type: 'application/ld+json', innerHTML: JSON.stringify(breadcrumbSchema.value) },
  ],
}))
</script>

<template>
  <div>
    <div aria-hidden="true" class="aurora-reading-progress">
      <span :style="{ width: `${readingProgress}%` }" />
    </div>

    <article class="aurora-wrap-narrow relative z-10 pb-10">
    <header class="py-14 md:py-24">
      <NuxtLink
        class="inline-flex min-h-6 items-center gap-2 font-aurora-mono text-xs uppercase tracking-widest text-haze transition-colors hover:text-fog"
        to="/writing"
      >
        ← {{ t('writing.backToWriting') }}
      </NuxtLink>

      <div class="mt-8 flex flex-wrap items-center gap-3 font-aurora-mono text-xs text-haze">
        <span>{{ formatDisplayDate(detail.publishedAt) }}</span>
        <span aria-hidden="true">·</span>
        <span>{{ t('writing.readingTime', { minutes: detail.readingTimeMinutes }) }}</span>
      </div>

      <p v-if="detail.categories.length" class="mt-6 font-aurora-mono text-xs uppercase tracking-[0.2em] text-aurora-teal">
        {{ detail.categories.join(' · ') }}
      </p>
      <h1 class="mt-4 text-4xl font-bold leading-[1.05] tracking-tight text-fog md:text-6xl">
        {{ detail.title }}
      </h1>
      <p v-if="detail.subtitle" class="mt-4 text-xl leading-relaxed text-mist">
        {{ detail.subtitle }}
      </p>
      <p class="mt-6 max-w-2xl leading-relaxed text-mist">{{ detail.excerpt }}</p>

      <div v-if="image" class="mt-10 overflow-hidden rounded-2xl border border-hairline">
        <img :alt="image.alt" :src="image.src" fetchpriority="high" loading="eager">
      </div>

      <nav v-if="toc.length" class="mt-10 border-l border-hairline pl-5" :aria-label="t('writing.articleContent')">
        <p class="mb-3 font-aurora-mono text-[12px] uppercase tracking-[0.2em] text-haze">
          {{ t('writing.articleContent') }}
        </p>
        <a
          v-for="item in toc"
          :key="item.id"
          :class="[
            'block py-1 text-sm text-mist transition-colors hover:text-fog',
            item.level === 3 && 'pl-4 text-xs',
          ]"
          :href="`#${item.id}`"
        >
          {{ item.text }}
        </a>
      </nav>
    </header>

    <div class="aurora-prose" data-article-body>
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
          <footer v-if="block.attribution" class="mt-2 text-sm text-haze">{{ block.attribution }}</footer>
        </blockquote>
        <figure v-else-if="block.kind === 'code'">
          <figcaption v-if="block.language" class="mb-2 font-aurora-mono text-[12px] uppercase tracking-widest text-haze">
            {{ block.language }}
          </figcaption>
          <pre><code>{{ block.code }}</code></pre>
        </figure>
      </template>
    </div>

    <footer class="mt-16 border-t border-hairline pt-8">
      <div class="flex flex-wrap gap-2">
        <span v-for="tag in detail.tags" :key="tag" class="aurora-chip">{{ tag }}</span>
      </div>

      <nav class="mt-8 grid gap-4 md:grid-cols-2" :aria-label="t('writing.articleNavigationLabel')">
        <NuxtLink v-if="previous" :to="`/writing/${previous.slug}`" class="aurora-card aurora-card--hover">
          <p class="font-aurora-mono text-[12px] uppercase tracking-widest text-haze">
            ← {{ t('writing.previousArticle') }}
          </p>
          <p class="mt-2 font-semibold text-fog">{{ previous.title }}</p>
        </NuxtLink>
        <NuxtLink v-if="next" :to="`/writing/${next.slug}`" class="aurora-card aurora-card--hover md:text-right">
          <p class="font-aurora-mono text-[12px] uppercase tracking-widest text-haze">
            {{ t('writing.nextArticle') }} →
          </p>
          <p class="mt-2 font-semibold text-fog">{{ next.title }}</p>
        </NuxtLink>
      </nav>

      <section v-if="related.length" class="mt-12">
        <h2 class="mb-4 font-aurora-mono text-[12px] uppercase tracking-[0.2em] text-haze">
          {{ t('writing.relatedWriting') }}
        </h2>
        <ul class="space-y-3">
          <li v-for="item in related" :key="item.id">
            <NuxtLink class="inline-flex min-h-6 items-center font-semibold text-fog hover:text-aurora-teal" :to="`/writing/${item.slug}`">
              {{ item.title }} ↗
            </NuxtLink>
          </li>
        </ul>
      </section>
    </footer>
    </article>
  </div>
</template>
