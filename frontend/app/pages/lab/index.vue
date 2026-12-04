<script setup lang="ts">
import { createCollectionPageSchema } from '~/utils/structured-data'

const { t, locale } = useI18n()
const runtimeConfig = useRuntimeConfig()
const { items } = useLabList()

const heroLines = computed(() => {
  const full = t('lab.heroTitle')
  const accent = t('lab.heroAccent')
  const accentIndex = full.indexOf(accent)

  if (accentIndex < 0) {
    return { first: full, second: '', accent: '', suffix: '' }
  }

  const prefix = full.slice(0, accentIndex).trimEnd()
  const suffix = full.slice(accentIndex + accent.length)
  const splitIndex = Math.max(prefix.lastIndexOf('，'), prefix.lastIndexOf(', '), prefix.lastIndexOf(' '))

  if (splitIndex < 0) {
    return { first: '', second: prefix, accent, suffix }
  }

  const isChineseComma = prefix[splitIndex] === '，'
  return {
    first: prefix.slice(0, splitIndex + (isChineseComma ? 1 : 0)).trimEnd(),
    second: prefix.slice(splitIndex + 1).trimStart(),
    accent,
    suffix,
  }
})

const canonicalUrl = computed(() => new URL('/lab', runtimeConfig.public.siteUrl).toString())
const pageTitle = computed(() => `${t('lab.pageTitle')} — ESON`)
const description = computed(() => t('lab.pageLede'))
const collectionJsonLd = computed(() =>
  createCollectionPageSchema({
    name: pageTitle.value,
    description: description.value,
    url: canonicalUrl.value,
    inLanguage: locale.value,
    items: items.value.map((item) => ({
      name: item.title,
      url: new URL(`/lab/${item.slug}`, runtimeConfig.public.siteUrl).toString(),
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
  <div aria-hidden="true" class="aurora-lab-grid pointer-events-none fixed inset-0 z-0" />

  <div class="aurora-wrap relative z-10 pb-10">
    <header class="py-16 md:py-28">
      <span class="mb-6 inline-block rounded-full border border-hairline bg-white/5 px-3 py-1 font-aurora-mono text-[12px] font-bold uppercase tracking-[0.2em] text-aurora-teal">
        {{ t('lab.sandbox') }}
      </span>
      <h1 class="max-w-4xl text-4xl font-extrabold leading-[0.95] tracking-tighter text-fog md:text-6xl lg:text-7xl">
        {{ heroLines.first }}<br>
        {{ heroLines.second }}<span class="text-aurora-blue">{{ heroLines.accent }}</span>{{ heroLines.suffix }}
      </h1>
      <p class="mt-8 max-w-2xl text-lg leading-relaxed text-mist md:text-xl">
        {{ t('lab.pageLede') }}
      </p>
    </header>

    <section class="grid grid-cols-1 gap-x-12 gap-y-20 md:grid-cols-2">
      <LabCard v-for="(item, index) in items" :key="item.id" :index="index" :item="item" />

      <article class="flex flex-col justify-center rounded-[24px] border-2 border-dashed border-hairline p-8 text-center md:p-10">
        <h2 class="text-2xl font-bold text-fog">{{ t('lab.ctaTitle') }}</h2>
        <p class="mx-auto mt-4 max-w-sm text-sm leading-relaxed text-mist">{{ t('lab.ctaBody') }}</p>
        <UiButton class="mx-auto mt-8" shape="pill" to="/contact">
          {{ t('lab.ctaAction') }}
          <span aria-hidden="true">↗</span>
        </UiButton>
      </article>
    </section>
  </div>
</template>
