<script setup lang="ts">
import { sortExperiences } from '~/utils/aurora'
import { createCollectionPageSchema } from '~/utils/structured-data'

const { t, locale } = useI18n()
const runtimeConfig = useRuntimeConfig()
const { items } = useExperienceList()

const sorted = computed(() => sortExperiences(items.value))
const career = computed(() => sorted.value.filter((item) => item.employmentType !== 'OTHER'))
const education = computed(() => sorted.value.filter((item) => item.employmentType === 'OTHER'))

const canonicalUrl = computed(() => new URL('/experience', runtimeConfig.public.siteUrl).toString())
const pageTitle = computed(() => `${t('experience.pageTitle')} — ESON`)
const description = computed(() => t('experience.pageLede'))
const collectionJsonLd = computed(() =>
  createCollectionPageSchema({
    name: pageTitle.value,
    description: description.value,
    url: canonicalUrl.value,
    inLanguage: locale.value,
    items: sorted.value.map((item) => ({
      name: `${item.title} · ${item.organization ?? ''}`,
      url: `${canonicalUrl.value}#${item.slug}`,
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
  <div class="aurora-wrap-narrow relative z-10 pb-10">
    <header class="py-16 md:py-28">
      <p class="mb-5 font-aurora-mono text-xs uppercase tracking-[0.2em] text-aurora-teal">
        {{ t('experience.eyebrow') }}
      </p>
      <h1 class="text-4xl font-bold leading-[1.05] tracking-tight text-fog md:text-6xl">
        {{ t('experience.pageTitle') }}
      </h1>
      <p class="mt-6 max-w-2xl text-lg leading-relaxed text-mist">
        {{ t('experience.pageLede') }}
      </p>
    </header>

    <StoryTimeline :items="career" />

    <section v-if="education.length" class="mt-20 border-t border-hairline pt-10">
      <p class="mb-6 font-aurora-mono text-xs uppercase tracking-[0.2em] text-haze">
        {{ t('experience.education') }}
      </p>
      <article v-for="item in education" :key="item.id" class="aurora-card">
        <p class="font-aurora-mono text-xs text-haze">{{ item.period }}</p>
        <h2 class="mt-3 text-lg font-semibold text-fog">{{ item.title }}</h2>
        <p class="mt-1 text-sm text-mist">{{ item.organization }}</p>
      </article>
    </section>
  </div>
</template>
