<script setup lang="ts">
import { createCollectionPageSchema } from '~/utils/structured-data'

const { t, locale } = useI18n()
const { items } = useLabList()
const runtimeConfig = useRuntimeConfig()
const experiment = computed(() => items.value[0] ?? null)
const canonicalUrl = computed(() => new URL('/lab', runtimeConfig.public.siteUrl).toString())
const title = computed(() => `${t('portfolio.lab.title')} — ESON`)
const collectionJsonLd = computed(() => createCollectionPageSchema({
  name: title.value,
  description: t('portfolio.lab.lede'),
  url: canonicalUrl.value,
  inLanguage: locale.value,
  items: items.value.map((item) => ({
    name: item.title,
    url: new URL(`/lab/${item.slug}`, runtimeConfig.public.siteUrl).toString(),
  })),
}))

useSeoMeta({
  title: () => title.value,
  description: () => t('portfolio.lab.lede'),
  ogTitle: () => title.value,
  ogDescription: () => t('portfolio.lab.lede'),
  ogType: 'website',
  ogUrl: () => canonicalUrl.value,
  twitterCard: 'summary_large_image',
  twitterTitle: () => title.value,
  twitterDescription: () => t('portfolio.lab.lede'),
})

useHead(() => ({
  link: [{ href: canonicalUrl.value, rel: 'canonical' }],
  script: [{ type: 'application/ld+json', innerHTML: JSON.stringify(collectionJsonLd.value) }],
}))
</script>

<template>
  <div class="site-wrap">
    <header class="site-lab-head">
      <div>
        <p class="site-kicker">{{ t('portfolio.lab.kicker') }}</p>
        <h1 class="site-heading">{{ t('portfolio.lab.title') }}</h1>
        <p class="site-copy mt-4 max-w-[780px]">{{ t('portfolio.lab.lede') }}</p>
      </div>
      <span v-if="experiment" class="site-status">{{ t(`lab.status.${experiment.status}`) }} · {{ experiment.year }}</span>
    </header>

    <section class="site-workflow" aria-labelledby="workflow-title">
      <p class="site-kicker">{{ t('portfolio.lab.workflowEyebrow') }}</p>
      <h2 id="workflow-title">{{ t('portfolio.lab.workflowTitle') }}</h2>
      <ol class="site-workflow__steps">
        <li v-for="step in 4" :key="step" class="site-workflow__step">
          <span class="site-section-label">0{{ step }} / {{ t(`portfolio.lab.step${step}Label`) }}</span>
          <h3>{{ t(`portfolio.lab.step${step}Title`) }}</h3>
          <p>{{ t(`portfolio.lab.step${step}Copy`) }}</p>
        </li>
      </ol>
    </section>

    <section class="site-lab-notes" aria-labelledby="lab-notes-title">
      <p class="site-kicker">{{ t('portfolio.lab.notes') }}</p>
      <h2 id="lab-notes-title" class="site-heading">{{ t('portfolio.lab.notes') }}</h2>
      <div class="site-lab-notes__grid">
        <article v-for="index in 3" :key="index" class="site-lab-note">
          <span class="site-about-capability__index">0{{ index }}</span>
          <h3>{{ t(`portfolio.lab.note${index}`) }}</h3>
          <p>{{ t(`portfolio.lab.note${index}Copy`) }}</p>
        </article>
      </div>
    </section>

    <section class="site-dark-panel site-lab-status">
      <div>
        <p class="site-delivery__label">{{ t('portfolio.lab.statusLabel') }}</p>
        <p>{{ t('portfolio.lab.statusCopy') }}</p>
      </div>
      <NuxtLink v-if="experiment" class="site-button site-button--primary" :to="`/lab/${experiment.slug}`">
        {{ t('portfolio.lab.openRecord') }} <span aria-hidden="true" class="site-button__arrow">↗</span>
      </NuxtLink>
      <NuxtLink v-else class="site-button site-button--primary" to="/contact">
        {{ t('nav.contact') }} <span aria-hidden="true" class="site-button__arrow">↗</span>
      </NuxtLink>
    </section>
  </div>
</template>
