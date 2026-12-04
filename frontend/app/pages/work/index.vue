<script setup lang="ts">
import { createCollectionPageSchema } from '~/utils/structured-data'

const { t, locale } = useI18n()
const { items } = useWorkList()
const runtimeConfig = useRuntimeConfig()
const flagship = computed(() => items.value.find((item) => item.slug === 'eson-web') ?? items.value[0] ?? null)
const otherProjects = computed(() => items.value.filter((item) => item.slug !== flagship.value?.slug))
const canonicalUrl = computed(() => new URL('/work', runtimeConfig.public.siteUrl).toString())
const title = computed(() => `${t('portfolio.work.title')} — ESON`)
const collectionJsonLd = computed(() => createCollectionPageSchema({
  name: title.value,
  description: t('portfolio.work.lede'),
  url: canonicalUrl.value,
  inLanguage: locale.value,
  items: items.value.map((item) => ({
    name: item.title,
    url: new URL(`/work/${item.slug}`, runtimeConfig.public.siteUrl).toString(),
  })),
}))

useSeoMeta({
  title: () => title.value,
  description: () => t('portfolio.work.lede'),
  ogTitle: () => title.value,
  ogDescription: () => t('portfolio.work.lede'),
  ogType: 'website',
  ogUrl: () => canonicalUrl.value,
  twitterCard: 'summary_large_image',
  twitterTitle: () => title.value,
  twitterDescription: () => t('portfolio.work.lede'),
})

useHead(() => ({
  link: [{ href: canonicalUrl.value, rel: 'canonical' }],
  script: [{ type: 'application/ld+json', innerHTML: JSON.stringify(collectionJsonLd.value) }],
}))
</script>

<template>
  <div class="site-wrap">
    <header class="site-page-head site-page-head--wide">
      <p class="site-kicker">{{ t('portfolio.work.kicker') }}</p>
      <h1 class="site-heading">{{ t('portfolio.work.title') }}</h1>
      <p class="site-page-head__lede">{{ t('portfolio.work.lede') }}</p>
    </header>

    <article v-if="flagship" class="site-flagship" aria-labelledby="flagship-title">
      <div class="site-flagship__details">
        <div>
          <p class="site-kicker">{{ t('portfolio.work.flagshipEyebrow') }}</p>
          <h2 id="flagship-title">{{ flagship.title }}</h2>
          <p class="site-flagship__copy">{{ flagship.summary }}</p>
        </div>
        <div class="site-flagship__role">
          <p class="site-flagship__role-label">{{ t('portfolio.work.roleLabel') }}</p>
          <p class="site-flagship__role-value">{{ t('portfolio.work.roleValue') }}</p>
          <NuxtLink class="site-button site-button--primary mt-5" :to="`/work/${flagship.slug}`">
            {{ t('portfolio.work.readCase') }} <span aria-hidden="true" class="site-button__arrow">↗</span>
          </NuxtLink>
        </div>
      </div>
      <div class="site-flagship__map">
        <p class="site-delivery__label">{{ t('portfolio.work.mapLabel') }}</p>
        <ol class="site-delivery__steps">
          <li v-for="step in 5" :key="step" class="site-delivery__step">
            <span class="site-delivery__node">0{{ step }}</span>
            <span>{{ t(`portfolio.work.stage${step}`) }}</span>
          </li>
        </ol>
        <p class="site-delivery__note">{{ t('portfolio.work.mapNote') }}</p>
      </div>
    </article>

    <section class="site-project-contexts" :aria-label="t('portfolio.work.contexts')">
      <article v-for="(project, index) in otherProjects" :key="project.id" class="site-project-context">
        <p class="site-section-label">0{{ index + 2 }} / {{ project.categories.join(' · ') }}</p>
        <h2>{{ project.title }}</h2>
        <p>{{ project.summary }}</p>
        <NuxtLink class="site-lab-preview__link" :to="`/work/${project.slug}`">
          {{ t('portfolio.work.readCase') }} ↗
        </NuxtLink>
      </article>
      <p v-if="otherProjects.length === 0" class="site-copy-small">{{ t('portfolio.work.lede') }}</p>
    </section>

    <section class="site-principles" aria-labelledby="work-principles-title">
      <p class="site-kicker">{{ t('portfolio.work.principles') }}</p>
      <h2 id="work-principles-title" class="site-heading">{{ t('portfolio.work.nextTitle') }}</h2>
      <div class="site-principles__grid">
        <article v-for="index in 3" :key="index" class="site-principle">
          <span class="site-principle__index">0{{ index }}</span>
          <h3>{{ t(`portfolio.work.principle${index}`) }}</h3>
          <p>{{ t(`portfolio.work.principle${index}Copy`) }}</p>
        </article>
      </div>
    </section>

    <section class="site-next">
      <div>
        <p class="site-kicker">{{ t('portfolio.work.nextEyebrow') }}</p>
        <h2>{{ t('portfolio.work.nextTitle') }}</h2>
      </div>
      <NuxtLink class="site-button site-button--secondary" to="/contact">
        {{ t('portfolio.contact.projectAction') }} <span aria-hidden="true" class="site-button__arrow">↗</span>
      </NuxtLink>
    </section>
  </div>
</template>
