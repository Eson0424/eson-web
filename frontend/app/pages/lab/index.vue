<script setup lang="ts">
import { createCollectionPageSchema, serializeJsonLd } from '~/utils/structured-data'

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
  script: [{ type: 'application/ld+json', innerHTML: serializeJsonLd(collectionJsonLd.value) }],
}))
</script>

<template>
  <div>
    <div aria-hidden="true" class="aurora-lab-grid pointer-events-none fixed inset-0 z-0" />

    <div class="aurora-lab-shell relative z-10">
      <UiReveal as="header" class="aurora-lab-hero">
        <span class="aurora-lab-kicker font-aurora-mono">
          {{ t('lab.sandbox') }}
        </span>
        <h1 class="aurora-lab-title">
          {{ heroLines.first }}<br>
          {{ heroLines.second }}<span class="text-aurora-blue">{{ heroLines.accent }}</span>{{ heroLines.suffix }}
        </h1>
        <p class="aurora-lab-lede">
          {{ t('lab.pageLede') }}
        </p>
      </UiReveal>

      <section v-if="items.length" class="aurora-lab-card-grid">
        <UiReveal
          v-for="(item, index) in items"
          :key="item.id"
          as="div"
          :delay="100 + index * 100"
        >
          <LabCard :index="index" :item="item" />
        </UiReveal>
      </section>

      <p v-else class="aurora-lab-empty">{{ t('lab.empty') }}</p>

      <UiReveal as="section" class="aurora-lab-cta" :delay="200">
        <h2>{{ t('lab.ctaTitle') }}</h2>
        <p>{{ t('lab.ctaBody') }}</p>
        <UiButton class="aurora-lab-cta__button" shape="pill" size="lg" to="/contact">
          {{ t('lab.ctaAction') }}
        </UiButton>
      </UiReveal>
    </div>
  </div>
</template>
