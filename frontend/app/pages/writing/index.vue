<script setup lang="ts">
import { formatDisplayDate } from '~/utils/date-display'
import { createCollectionPageSchema } from '~/utils/structured-data'

const { t, locale } = useI18n()
const runtimeConfig = useRuntimeConfig()
const { items } = useWritingList()

const canonicalUrl = computed(() => new URL('/writing', runtimeConfig.public.siteUrl).toString())
const pageTitle = computed(() => `${t('writing.pageTitle')} — ESON`)
const description = computed(() => t('writing.pageLede'))
const collectionJsonLd = computed(() =>
  createCollectionPageSchema({
    name: pageTitle.value,
    description: description.value,
    url: canonicalUrl.value,
    inLanguage: locale.value,
    items: items.value.map((item) => ({
      name: item.title,
      url: new URL(`/writing/${item.slug}`, runtimeConfig.public.siteUrl).toString(),
    })),
  }),
)

useSeoMeta({
  title: () => pageTitle.value,
  description: () => description.value,
  ogTitle: () => pageTitle.value,
  ogDescription: () => description.value,
  ogType: 'website',
  ogUrl: () => canonicalUrl.value,
  twitterCard: 'summary_large_image',
  twitterTitle: () => pageTitle.value,
  twitterDescription: () => description.value,
})

useHead(() => ({
  link: [{ href: canonicalUrl.value, rel: 'canonical' }],
  script: [{ type: 'application/ld+json', innerHTML: JSON.stringify(collectionJsonLd.value) }],
}))
</script>

<template>
  <div class="aurora-wrap relative z-10 pb-10">
    <header class="py-16 md:py-28">
      <div class="mb-4 flex items-baseline gap-4">
        <span class="font-aurora-mono text-xs uppercase tracking-widest text-haze">
          {{ t('writing.archiveKicker') }}
        </span>
        <span aria-hidden="true" class="h-px flex-1 bg-gradient-to-r from-white/10 to-transparent" />
      </div>
      <h1 class="mb-6 text-4xl font-bold leading-[1] tracking-tighter md:text-6xl">
        {{ t('writing.pageTitle') }}
        <span class="aurora-text italic">{{ t('writing.titleAccent') }}</span>
      </h1>
      <p class="max-w-2xl text-lg leading-relaxed text-mist">
        {{ t('writing.pageLede') }}
      </p>
    </header>

    <section :aria-label="t('writing.pageTitle')">
      <NuxtLink
        v-for="item in items"
        :key="item.id"
        :to="`/writing/${item.slug}`"
        class="group grid gap-3 border-b border-hairline py-7 transition-colors hover:bg-white/[0.02] md:grid-cols-[120px_1fr_auto] md:gap-8 md:px-4 md:hover:-mx-4"
      >
        <span class="font-aurora-mono text-xs text-haze">{{ formatDisplayDate(item.publishedAt) }}</span>

        <div>
          <h2 class="text-xl font-semibold text-fog transition-colors group-hover:text-aurora-teal md:text-2xl">
            {{ item.title }}
            <span aria-hidden="true" class="inline-block opacity-0 transition-opacity group-hover:opacity-100">→</span>
          </h2>
          <p v-if="item.subtitle" class="mt-1 text-sm text-mist">{{ item.subtitle }}</p>
          <p class="mt-3 max-w-2xl text-sm leading-relaxed text-mist">{{ item.excerpt }}</p>
          <div class="mt-4 flex flex-wrap gap-2">
            <span v-for="tag in item.tags" :key="tag" class="aurora-chip">{{ tag }}</span>
          </div>
        </div>

        <span class="font-aurora-mono text-[11px] text-haze md:text-right">
          {{ t('writing.readingTime', { minutes: item.readingTimeMinutes }) }}
        </span>
      </NuxtLink>
    </section>
  </div>
</template>
