<script setup lang="ts">
import { formatDisplayDate } from '~/utils/date-display'
import { createCollectionPageSchema } from '~/utils/structured-data'

const { t, locale } = useI18n()
const { items } = useWritingList()
const runtimeConfig = useRuntimeConfig()
const canonicalUrl = computed(() => new URL('/writing', runtimeConfig.public.siteUrl).toString())
const title = computed(() => `${t('portfolio.writing.title')} — ESON`)
const collectionJsonLd = computed(() => createCollectionPageSchema({
  name: title.value,
  description: t('portfolio.writing.title'),
  url: canonicalUrl.value,
  inLanguage: locale.value,
  items: items.value.map((item) => ({ name: item.title, url: new URL(`/writing/${item.slug}`, runtimeConfig.public.siteUrl).toString() })),
}))

useSeoMeta({
  title: () => title.value,
  description: () => t('portfolio.writing.title'),
  ogTitle: () => title.value,
  ogDescription: () => t('portfolio.writing.title'),
  ogType: 'website',
  ogUrl: () => canonicalUrl.value,
  twitterCard: 'summary_large_image',
  twitterTitle: () => title.value,
  twitterDescription: () => t('portfolio.writing.title'),
})

useHead(() => ({
  link: [{ href: canonicalUrl.value, rel: 'canonical' }],
  script: [{ type: 'application/ld+json', innerHTML: JSON.stringify(collectionJsonLd.value) }],
}))
</script>

<template>
  <div class="site-wrap">
    <header class="site-page-head site-page-head--wide">
      <p class="site-kicker">{{ t('portfolio.writing.kicker') }}</p>
      <h1 class="site-heading">{{ t('portfolio.writing.title') }}</h1>
    </header>
    <section v-if="items.length" class="site-writing-list" :aria-label="t('portfolio.writing.title')">
      <article v-for="(article, index) in items" :key="article.id" class="site-writing-item">
        <span class="site-about-capability__index">{{ String(index + 1).padStart(2, '0') }}</span>
        <div>
          <NuxtLink :to="`/writing/${article.slug}`"><h2>{{ article.title }}</h2></NuxtLink>
          <p>{{ article.subtitle || article.excerpt }}</p>
        </div>
        <span class="site-writing-item__meta">{{ article.categories.join(' · ') }}<br>{{ formatDisplayDate(article.publishedAt) }} · {{ t('writing.readingTime', { minutes: article.readingTimeMinutes }) }}</span>
      </article>
    </section>
    <section v-else class="site-content-note" aria-live="polite">
      <h2>{{ t('writing.empty') }}</h2>
      <p>{{ t('writing.emptyHint') }}</p>
    </section>
  </div>
</template>
