<script setup lang="ts">
import { createCollectionPageSchema } from '~/utils/structured-data'

const { t, locale } = useI18n()
const { items } = useWorkList()
const runtimeConfig = useRuntimeConfig()

const canonicalUrl = computed(() => new URL('/work', runtimeConfig.public.siteUrl).toString())
const pageTitle = computed(() => `${t('work.titleIndex')} — ESON`)
const description = computed(() => t('work.pageLede'))
const collectionJsonLd = computed(() =>
  createCollectionPageSchema({
    name: pageTitle.value,
    description: description.value,
    url: canonicalUrl.value,
    inLanguage: locale.value,
    items: items.value.map((item) => ({
      name: item.title,
      url: new URL(`/work/${item.slug}`, runtimeConfig.public.siteUrl).toString(),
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
  <div class="relative">
    <TechTicker :words="['Archive', 'Index', 'Works', 'Selected', 'Projects']" />

    <div class="aurora-wrap relative z-10">
    <header class="py-16 md:py-28">
      <div class="mb-4 flex items-baseline gap-4">
        <span class="font-aurora-mono text-xs uppercase tracking-widest text-haze">
          {{ t('work.indexView') }}
        </span>
        <span aria-hidden="true" class="h-px flex-1 bg-gradient-to-r from-white/10 to-transparent" />
      </div>
      <h1 class="mb-6 text-4xl font-bold leading-[1] tracking-tighter md:text-6xl">
        {{ t('work.titleIndex') }}
        <span class="aurora-text italic">{{ t('work.titleAccent') }}</span>
      </h1>
      <p class="max-w-2xl text-lg leading-relaxed text-mist">
        {{ t('work.pageLede') }}
      </p>
    </header>

    <section class="pb-16 md:pb-24" :aria-label="t('work.titleIndex')">
      <div class="hidden grid-cols-[60px_80px_1fr_240px_100px] gap-4 border-b border-hairline pb-4 font-aurora-mono text-[12px] uppercase tracking-widest text-haze md:grid">
        <span>{{ t('work.noLabel') }}</span>
        <span>{{ t('work.metaYear') }}</span>
        <span>{{ t('work.projectLabel') }}</span>
        <span>{{ t('work.metaStack') }}</span>
        <span class="text-right">{{ t('work.metaStatus') }}</span>
      </div>

      <div>
        <WorkRow v-for="(item, index) in items" :key="item.id" :index="index" :item="item" />
      </div>

      <div class="mt-12 flex flex-col items-center gap-5">
        <p class="font-aurora-mono text-xs uppercase tracking-widest text-haze">
          {{ t('work.allProjects') }} · {{ String(items.length).padStart(2, '0') }}
        </p>
        <UiButton to="/lab" variant="secondary">
          {{ t('work.viewLab') }}
          <span aria-hidden="true">↗</span>
        </UiButton>
      </div>
    </section>
    </div>
  </div>
</template>
