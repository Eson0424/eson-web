<script setup lang="ts">
import { createBreadcrumbSchema, createCreativeWorkSchema } from '~/utils/structured-data'

const route = useRoute()
const { t, locale } = useI18n()
const runtimeConfig = useRuntimeConfig()
const slug = computed(() => String(route.params.slug ?? ''))
const workData = useWorkDetail(slug)
await workData
const { work, notFound } = workData

if (notFound.value) {
  throw createError({ statusCode: 404, statusMessage: t('work.notFoundTitle'), message: t('work.notFoundMessage'), fatal: true })
}

const detail = work.value
if (!detail) {
  throw createError({ statusCode: 500, statusMessage: t('states.errorWork'), message: t('states.errorHint'), fatal: true })
}

const isEsonWeb = detail.slug === 'eson-web'
const pageTitle = computed(() => detail.seoTitle ?? `${detail.title} — ESON`)
const pageDescription = computed(() => detail.seoDescription ?? detail.summary)
const canonicalUrl = computed(() => new URL(`/work/${detail.slug}`, runtimeConfig.public.siteUrl).toString())
const facts = computed(() => [
  { label: t('portfolio.case.role'), value: t('portfolio.case.roleValue') },
  { label: t('portfolio.case.scope'), value: detail.technologies.slice(0, 5).join(' · ') || detail.categories.join(' · ') },
  { label: t('portfolio.case.state'), value: detail.projectStatus ?? t('portfolio.case.state') },
])
const caseSteps = computed(() => Array.from({ length: 5 }, (_, index) => ({
  title: t(`portfolio.case.step${index + 1}`),
  detail: t(`portfolio.case.step${index + 1}Detail`),
})))
const sections = computed(() => detail.sections.filter((section) =>
  section.paragraphs.length > 0 || Boolean(section.bullets?.length),
))
const creativeWorkJsonLd = computed(() => createCreativeWorkSchema({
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
const breadcrumbJsonLd = computed(() => createBreadcrumbSchema(runtimeConfig.public.siteUrl, [
  { name: t('nav.home'), path: '/' },
  { name: t('nav.work'), path: '/work' },
  { name: detail.title, path: `/work/${detail.slug}` },
]))

useSeoMeta({
  title: () => pageTitle.value,
  description: () => pageDescription.value,
  ogTitle: () => pageTitle.value,
  ogDescription: () => pageDescription.value,
  ogType: 'article',
  ogUrl: () => canonicalUrl.value,
  twitterCard: 'summary_large_image',
  twitterTitle: () => pageTitle.value,
  twitterDescription: () => pageDescription.value,
})

useHead(() => ({
  link: [{ href: canonicalUrl.value, rel: 'canonical' }],
  script: [
    { type: 'application/ld+json', innerHTML: JSON.stringify(creativeWorkJsonLd.value) },
    { type: 'application/ld+json', innerHTML: JSON.stringify(breadcrumbJsonLd.value) },
  ],
}))
</script>

<template>
  <article class="site-wrap">
    <header class="site-case-hero">
      <div>
        <NuxtLink class="site-lab-preview__link" to="/work">{{ t('portfolio.case.breadcrumb') }} ↗</NuxtLink>
        <h1>{{ isEsonWeb ? t('portfolio.case.title') : detail.subtitle || detail.title }}</h1>
        <p class="site-case-hero__name">{{ detail.title }}</p>
        <p class="site-case-hero__summary">{{ detail.summary }}</p>
        <a v-if="detail.projectUrl" class="site-lab-preview__link mt-6 inline-block" :href="detail.projectUrl" rel="noopener noreferrer" target="_blank">
          {{ t('work.linkProject') }} ↗
        </a>
      </div>
      <dl class="site-project-facts">
        <div v-for="fact in facts" :key="fact.label" class="site-project-facts__row">
          <dt class="site-project-facts__label">{{ fact.label }}</dt>
          <dd class="site-project-facts__value">{{ fact.value }}</dd>
        </div>
      </dl>
    </header>

    <section class="site-dark-panel site-case-process" aria-labelledby="case-process-title">
      <p class="site-delivery__label">{{ t('portfolio.case.systemEyebrow') }}</p>
      <h2 id="case-process-title">{{ t('portfolio.case.systemTitle') }}</h2>
      <ol class="site-case-process__grid">
        <li v-for="(step, index) in caseSteps" :key="step.title" class="site-case-process__step">
          <span>0{{ index + 1 }}</span>
          <h3>{{ step.title }}</h3>
          <p>{{ step.detail }}</p>
        </li>
      </ol>
    </section>

    <section v-for="(section, index) in sections" :key="section.id" class="site-case-section">
      <header>
        <p class="site-kicker">{{ String(index + 1).padStart(2, '0') }} / {{ section.title }}</p>
        <h2>{{ index === 0 ? t('portfolio.case.contextTitle') : section.title }}</h2>
      </header>
      <div class="site-case-section__body">
        <p v-for="paragraph in section.paragraphs" :key="paragraph">{{ paragraph }}</p>
        <ul v-if="section.bullets?.length">
          <li v-for="bullet in section.bullets" :key="bullet">{{ bullet }}</li>
        </ul>
      </div>
    </section>

    <nav class="site-next" :aria-label="t('portfolio.case.more')">
      <div>
        <p class="site-kicker">{{ t('portfolio.case.more') }}</p>
        <h2>{{ t('portfolio.case.moreTitle') }}</h2>
      </div>
      <NuxtLink class="site-button site-button--secondary" to="/work">
        {{ t('portfolio.case.backWork') }} <span aria-hidden="true" class="site-button__arrow">↗</span>
      </NuxtLink>
    </nav>
  </article>
</template>
