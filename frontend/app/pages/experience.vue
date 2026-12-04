<script setup lang="ts">
import { createCollectionPageSchema } from '~/utils/structured-data'

const { t, locale } = useI18n()
const { items } = useExperienceList()
const runtimeConfig = useRuntimeConfig()
const career = computed(() => items.value
  .filter((item) => item.employmentType !== 'OTHER')
  .sort((a, b) => (b.startDate ?? '').localeCompare(a.startDate ?? '')))
const education = computed(() => items.value.find((item) => item.employmentType === 'OTHER') ?? null)
const canonicalUrl = computed(() => new URL('/experience', runtimeConfig.public.siteUrl).toString())
const title = computed(() => `${t('portfolio.experience.title')} — ESON`)
const collectionJsonLd = computed(() => createCollectionPageSchema({
  name: title.value,
  description: t('portfolio.experience.lede'),
  url: canonicalUrl.value,
  inLanguage: locale.value,
  items: [...career.value, ...(education.value ? [education.value] : [])].map((item) => ({
    name: `${item.title} · ${item.organization ?? ''}`,
    url: `${canonicalUrl.value}#${item.slug}`,
  })),
}))

useSeoMeta({
  title: () => title.value,
  description: () => t('portfolio.experience.lede'),
  ogTitle: () => title.value,
  ogDescription: () => t('portfolio.experience.lede'),
  ogType: 'website',
  ogUrl: () => canonicalUrl.value,
  twitterCard: 'summary_large_image',
  twitterTitle: () => title.value,
  twitterDescription: () => t('portfolio.experience.lede'),
})

useHead(() => ({
  link: [{ href: canonicalUrl.value, rel: 'canonical' }],
  script: [{ type: 'application/ld+json', innerHTML: JSON.stringify(collectionJsonLd.value) }],
}))
</script>

<template>
  <div class="site-wrap">
    <header class="site-experience-head">
      <p class="site-kicker">{{ t('portfolio.experience.kicker') }}</p>
      <h1 class="site-heading">{{ t('portfolio.experience.title') }}</h1>
      <p class="site-copy mt-4 max-w-[780px]">{{ t('portfolio.experience.lede') }}</p>
    </header>

    <section class="site-experience-timeline" :aria-label="t('portfolio.experience.title')">
      <article v-for="(entry, index) in career" :id="entry.slug" :key="entry.id" class="site-experience-entry">
        <span class="site-experience-entry__dot" aria-hidden="true" />
        <div>
          <p class="site-experience-entry__period">{{ entry.period || '—' }}</p>
          <h2>{{ entry.title }}</h2>
          <p class="site-experience-entry__domain">{{ entry.organization }}<span v-if="entry.location"> · {{ entry.location }}</span></p>
        </div>
        <p class="site-experience-entry__description">
          <span class="site-section-label">0{{ index + 1 }} / {{ entry.technologies.slice(0, 3).join(' · ') }}</span>
          <span class="mt-3 block">{{ entry.summary }}</span>
        </p>
      </article>
    </section>

    <section v-if="education" class="site-content-note">
      <p class="site-section-label">{{ t('portfolio.experience.education') }}</p>
      <strong>{{ education.title }}</strong>
      <span> · {{ education.organization }} · {{ education.period }}</span>
    </section>

    <p class="site-content-note">{{ t('portfolio.experience.note') }}</p>
    <section class="site-experience-action">
      <p class="site-kicker">{{ t('portfolio.experience.projects') }}</p>
      <NuxtLink class="site-button site-button--secondary" to="/work">
        {{ t('nav.work') }} <span aria-hidden="true" class="site-button__arrow">↗</span>
      </NuxtLink>
    </section>
  </div>
</template>
