<script setup lang="ts">
import { createBreadcrumbSchema, createCreativeWorkSchema } from '~/utils/structured-data'

const route = useRoute()
const { t, locale } = useI18n()
const runtimeConfig = useRuntimeConfig()
const { items } = useLabList()
const slug = computed(() => String(route.params.slug ?? ''))
const labData = useLabDetail(slug)
await labData
const { experiment, notFound } = labData

if (notFound.value) {
  throw createError({ statusCode: 404, statusMessage: t('lab.notFoundTitle'), message: t('lab.notFoundMessage'), fatal: true })
}

const detail = experiment.value
if (!detail) {
  throw createError({ statusCode: 500, statusMessage: t('states.errorLab'), message: t('states.errorHint'), fatal: true })
}

const pageTitle = computed(() => detail.seoTitle ?? `${detail.title} — ESON`)
const pageDescription = computed(() => detail.seoDescription ?? detail.summary)
const canonicalUrl = computed(() => new URL(`/lab/${detail.slug}`, runtimeConfig.public.siteUrl).toString())
const nextExperiment = computed(() => {
  const index = items.value.findIndex((item) => item.slug === detail.slug)
  return index >= 0 && items.value.length > 1 ? items.value[(index + 1) % items.value.length] : null
})
const schema = computed(() => createCreativeWorkSchema({
  type: 'CreativeWork',
  name: detail.title,
  description: pageDescription.value,
  url: canonicalUrl.value,
  inLanguage: locale.value,
  siteUrl: runtimeConfig.public.siteUrl,
  datePublished: detail.publishedAt,
  keywords: detail.technologies,
  section: detail.categories[0],
}))
const breadcrumbSchema = computed(() => createBreadcrumbSchema(runtimeConfig.public.siteUrl, [
  { name: t('nav.home'), path: '/' },
  { name: t('nav.lab'), path: '/lab' },
  { name: detail.title, path: `/lab/${detail.slug}` },
]))

useSeoMeta({
  title: () => pageTitle.value,
  description: () => pageDescription.value,
  ogTitle: () => pageTitle.value,
  ogDescription: () => pageDescription.value,
  ogType: 'article',
  ogUrl: () => canonicalUrl.value,
  ogLocale: () => locale.value === 'zh-CN' ? 'zh_CN' : 'en_US',
  twitterCard: 'summary_large_image',
  twitterTitle: () => pageTitle.value,
  twitterDescription: () => pageDescription.value,
})

useHead(() => ({
  link: [{ href: canonicalUrl.value, rel: 'canonical' }],
  script: [
    { type: 'application/ld+json', innerHTML: JSON.stringify(schema.value) },
    { type: 'application/ld+json', innerHTML: JSON.stringify(breadcrumbSchema.value) },
  ],
}))
</script>

<template>
  <article class="site-wrap">
    <header class="site-case-hero">
      <div>
        <NuxtLink class="site-lab-preview__link" to="/lab">{{ t('nav.lab') }} ↗</NuxtLink>
        <p class="site-kicker mt-8">{{ t(`lab.status.${detail.status}`) }} · {{ detail.year }}</p>
        <h1>{{ detail.title }}</h1>
        <p class="site-case-hero__name">{{ detail.subtitle || detail.summary }}</p>
        <p class="site-case-hero__summary">{{ detail.summary }}</p>
      </div>
      <aside class="site-project-facts">
        <dl>
        <div class="site-project-facts__row">
          <dt class="site-project-facts__label">{{ t('lab.statusLabel') }}</dt>
          <dd class="site-project-facts__value">{{ t(`lab.status.${detail.status}`) }}</dd>
        </div>
        <div class="site-project-facts__row">
          <dt class="site-project-facts__label">{{ t('lab.technologyLabel') }}</dt>
          <dd class="site-project-facts__value">{{ detail.technologies.join(' · ') }}</dd>
        </div>
        <div v-if="detail.projectUrl" class="site-project-facts__row">
          <dt class="site-project-facts__label">{{ t('work.linkProject') }}</dt>
          <dd class="site-project-facts__value">
            <a :href="detail.projectUrl" rel="noopener noreferrer" target="_blank">{{ detail.projectUrl }} ↗</a>
          </dd>
        </div>
        </dl>
      </aside>
    </header>

    <section class="site-dark-panel site-case-process" aria-labelledby="lab-flow-title">
      <p class="site-delivery__label">{{ t('portfolio.lab.workflowEyebrow') }}</p>
      <h2 id="lab-flow-title">{{ t('portfolio.lab.workflowTitle') }}</h2>
      <ol class="site-case-process__grid">
        <li v-for="(section, index) in detail.sections.slice(0, 5)" :key="section.id" class="site-case-process__step">
          <span>0{{ index + 1 }}</span>
          <h3>{{ section.title }}</h3>
          <p>{{ section.paragraphs[0] || section.bullets?.[0] }}</p>
        </li>
      </ol>
    </section>

    <section v-for="(section, index) in detail.sections" :key="section.id" class="site-case-section">
      <header>
        <p class="site-kicker">{{ String(index + 1).padStart(2, '0') }} / {{ section.title }}</p>
        <h2>{{ section.title }}</h2>
      </header>
      <div class="site-case-section__body">
        <p v-for="paragraph in section.paragraphs" :key="paragraph">{{ paragraph }}</p>
        <ul v-if="section.bullets?.length">
          <li v-for="bullet in section.bullets" :key="bullet">{{ bullet }}</li>
        </ul>
        <p v-if="section.kind === 'technology'" class="site-section-label mt-5">{{ detail.technologies.join(' · ') }}</p>
      </div>
    </section>

    <nav v-if="nextExperiment" class="site-next" :aria-label="t('lab.nextExperiment')">
      <div>
        <p class="site-kicker">{{ t('lab.nextExperiment') }}</p>
        <h2>{{ nextExperiment.title }}</h2>
      </div>
      <NuxtLink class="site-button site-button--secondary" :to="`/lab/${nextExperiment.slug}`">
        {{ t('lab.viewExperiment') }} <span aria-hidden="true" class="site-button__arrow">↗</span>
      </NuxtLink>
    </nav>
    <nav v-else class="site-next" :aria-label="t('nav.lab')">
      <div>
        <p class="site-kicker">{{ t('portfolio.lab.notes') }}</p>
        <h2>{{ t('portfolio.lab.statusCopy') }}</h2>
      </div>
      <NuxtLink class="site-button site-button--secondary" to="/lab">{{ t('nav.lab') }} ↗</NuxtLink>
    </nav>
  </article>
</template>
