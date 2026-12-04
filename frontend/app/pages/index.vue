<script setup lang="ts">
import { createPersonSchema, createWebsiteSchema } from '~/utils/structured-data'

const { t, locale } = useI18n()
const runtimeConfig = useRuntimeConfig()
const { items: projects } = useWorkList()
const { items: experiments } = useLabList()
const { items: experiences } = useExperienceList()
const { content: about } = useAboutContent()
const featured = computed(() => projects.value.find((item) => item.slug === 'eson-web') ?? projects.value[0] ?? null)
const experiment = computed(() => experiments.value[0] ?? null)
const currentExperience = computed(() => experiences.value.find((item) => item.current) ?? experiences.value[0] ?? null)
const capabilities = computed(() => about.value.capabilities.items.slice(0, 4))
const canonicalUrl = computed(() => new URL('/', runtimeConfig.public.siteUrl).toString())
const title = computed(() => `${t('portfolio.home.kicker')} — ESON`)
const websiteJsonLd = computed(() => createWebsiteSchema({
  name: 'ESON',
  url: canonicalUrl.value,
  description: t('portfolio.home.lede'),
  inLanguage: locale.value,
}))
const personJsonLd = computed(() => createPersonSchema({
  name: 'ESON',
  jobTitle: t('portfolio.home.kicker'),
  url: canonicalUrl.value,
  description: t('portfolio.home.lede'),
}))

useSeoMeta({
  title: () => title.value,
  description: () => t('portfolio.home.lede'),
  ogTitle: () => title.value,
  ogDescription: () => t('portfolio.home.lede'),
  ogType: 'website',
  ogUrl: () => canonicalUrl.value,
  ogLocale: () => locale.value === 'zh-CN' ? 'zh_CN' : 'en_US',
  twitterCard: 'summary_large_image',
  twitterTitle: () => title.value,
  twitterDescription: () => t('portfolio.home.lede'),
})

useHead(() => ({
  link: [{ href: canonicalUrl.value, rel: 'canonical' }],
  script: [
    { type: 'application/ld+json', innerHTML: JSON.stringify(websiteJsonLd.value) },
    { type: 'application/ld+json', innerHTML: JSON.stringify(personJsonLd.value) },
  ],
}))
</script>

<template>
  <div class="site-wrap">
    <section class="site-home-hero" aria-labelledby="home-title">
      <div class="site-home-hero__copy">
        <p class="site-kicker">{{ t('portfolio.home.kicker') }}</p>
        <h1 id="home-title" class="whitespace-pre-line">{{ t('portfolio.home.title') }}</h1>
        <p class="site-home-hero__lede">{{ t('portfolio.home.lede') }}</p>
        <div class="site-home-hero__actions">
          <NuxtLink class="site-button site-button--primary" to="/work">
            {{ t('portfolio.home.projects') }} <span aria-hidden="true" class="site-button__arrow">↗</span>
          </NuxtLink>
          <NuxtLink class="site-button site-button--secondary" to="/experience">
            {{ t('portfolio.home.experience') }} <span aria-hidden="true" class="site-button__arrow">↗</span>
          </NuxtLink>
        </div>
        <p class="site-home-hero__meta">{{ t('portfolio.home.meta') }}</p>
      </div>

      <aside class="site-process-card" :aria-label="t('portfolio.home.flowTitle')">
        <p class="site-process-card__title">{{ t('portfolio.home.flowTitle') }}</p>
        <ol class="site-process-steps">
          <li v-for="step in 4" :key="step" class="site-process-step site-motion-step">
            <span class="site-process-step__number">0{{ step }}</span>
            <div>
              <h2 class="site-process-step__title">{{ t(`portfolio.home.flow${step}Title`) }}</h2>
              <p class="site-process-step__detail">{{ t(`portfolio.home.flow${step}Detail`) }}</p>
            </div>
          </li>
        </ol>
        <p class="site-process-card__caption">{{ t('portfolio.home.flowCaption') }}</p>
      </aside>
    </section>

    <section v-if="featured" class="site-home-featured" aria-labelledby="featured-title">
      <div class="site-feature-intro">
        <p class="site-kicker">{{ t('portfolio.home.featuredEyebrow') }}</p>
        <h2 id="featured-title">{{ featured.title }}</h2>
        <p>{{ featured.summary }}</p>
        <span class="site-status site-status--live">{{ featured.projectStatus || t('portfolio.home.featuredTitle') }}</span>
        <NuxtLink class="site-lab-preview__link mt-5 inline-block" :to="`/work/${featured.slug}`">
          {{ t('portfolio.work.readCase') }} ↗
        </NuxtLink>
      </div>
      <div class="site-dark-panel site-delivery">
        <p class="site-delivery__label">{{ t('portfolio.home.deliveryLabel') }}</p>
        <ol class="site-delivery__steps">
          <li v-for="step in 4" :key="step" class="site-delivery__step">
            <span class="site-delivery__node">0{{ step }}</span>
            <span>{{ t(`portfolio.home.delivery${step}`) }}</span>
          </li>
        </ol>
        <p class="site-delivery__note">{{ t('portfolio.home.deliveryNote') }}</p>
      </div>
    </section>

    <section class="site-practice" aria-labelledby="practice-title">
      <p class="site-kicker">{{ t('portfolio.home.practiceEyebrow') }}</p>
      <div class="site-practice__grid">
        <article class="site-practice__item">
          <h2 id="practice-title">{{ t('portfolio.home.capability1') }}</h2>
          <p>{{ t('portfolio.home.proof1') }}</p>
        </article>
        <article class="site-practice__item">
          <h2>{{ t('portfolio.home.capability2') }}</h2>
          <p>{{ t('portfolio.home.proof2') }}</p>
        </article>
      </div>
    </section>

    <section class="site-capabilities" :aria-label="t('portfolio.home.capabilityEyebrow')">
      <p class="site-section-label">{{ t('portfolio.home.capabilityEyebrow') }}</p>
      <div class="site-capabilities__grid">
        <article v-for="(item, index) in capabilities" :key="item.id" class="site-capability">
          <span class="site-capability__index">0{{ index + 1 }}</span>
          <h2>{{ item.title }}</h2>
          <p>{{ item.description }}</p>
        </article>
      </div>
    </section>

    <section class="site-section" aria-labelledby="lab-preview-title">
      <p class="site-kicker">{{ t('portfolio.home.labEyebrow') }}</p>
      <h2 id="lab-preview-title" class="site-heading">{{ t('portfolio.home.labTitle') }}</h2>
      <p class="site-copy-small">{{ t('portfolio.home.labCopy') }}</p>
      <NuxtLink v-if="experiment" class="site-lab-preview" :to="`/lab/${experiment.slug}`">
        <div>
          <span class="site-section-label">{{ experiment.status }} · {{ experiment.year }}</span>
          <h3>{{ experiment.title }}</h3>
          <p>{{ experiment.summary }}</p>
        </div>
        <span class="site-lab-preview__link">{{ t('portfolio.home.labLink') }} ↗</span>
      </NuxtLink>
      <NuxtLink v-else class="site-lab-preview__link" to="/lab">{{ t('portfolio.home.labLink') }} ↗</NuxtLink>
    </section>

    <section v-if="currentExperience" class="site-home-experience" aria-labelledby="experience-preview-title">
      <p class="site-kicker">{{ t('portfolio.home.experienceEyebrow') }}</p>
      <h2 id="experience-preview-title">{{ t('portfolio.home.experienceTitle') }}</h2>
      <p>{{ currentExperience.period }} · {{ currentExperience.title }} · {{ currentExperience.organization }}</p>
      <p>{{ currentExperience.summary }}</p>
      <NuxtLink class="site-lab-preview__link" to="/experience">{{ t('portfolio.home.experience') }} ↗</NuxtLink>
    </section>

    <section class="site-dark-panel site-home-contact" aria-labelledby="home-contact-title">
      <div>
        <h2 id="home-contact-title">{{ t('portfolio.home.contactTitle') }}</h2>
        <p>{{ t('portfolio.home.contactCopy') }}</p>
      </div>
      <NuxtLink class="site-button site-button--primary" to="/contact">
        {{ t('portfolio.home.contactAction') }} <span aria-hidden="true" class="site-button__arrow">↗</span>
      </NuxtLink>
    </section>
  </div>
</template>
