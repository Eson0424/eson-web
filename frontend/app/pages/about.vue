<script setup lang="ts">
const { t, locale } = useI18n()
const { content } = useAboutContent()
const { items: experiences } = useExperienceList()
const career = computed(() => experiences.value.filter((item) => item.employmentType !== 'OTHER').slice(0, 5))
const capabilities = computed(() => content.value.capabilities.items)
const runtimeConfig = useRuntimeConfig()
const canonicalUrl = computed(() => new URL('/about', runtimeConfig.public.siteUrl).toString())
const title = computed(() => `${t('portfolio.about.title')} — ESON`)

useSeoMeta({
  title: () => title.value,
  description: () => content.value.hero.lead,
  ogTitle: () => title.value,
  ogDescription: () => content.value.hero.lead,
  ogType: 'profile',
  ogUrl: () => canonicalUrl.value,
  twitterCard: 'summary_large_image',
  twitterTitle: () => title.value,
  twitterDescription: () => content.value.hero.lead,
})

useHead(() => ({
  link: [{ href: canonicalUrl.value, rel: 'canonical' }],
  htmlAttrs: { lang: locale.value },
}))
</script>

<template>
  <div class="site-wrap">
    <header class="site-about-head">
      <div>
        <p class="site-kicker">{{ t('portfolio.about.kicker') }}</p>
        <h1 class="site-heading">{{ t('portfolio.about.title') }}</h1>
        <p class="site-copy mt-4">{{ content.hero.lead }}</p>
      </div>
      <aside class="site-about-head__aside">
        <p class="site-section-label">{{ t('portfolio.about.workingMode') }}</p>
        <strong>{{ content.philosophy.title }}</strong>
        <p class="site-copy-small">{{ content.philosophy.lede }}</p>
      </aside>
    </header>

    <section class="site-about-capabilities" aria-labelledby="about-capabilities-title">
      <p class="site-kicker">{{ t('portfolio.about.capabilities') }}</p>
      <h2 id="about-capabilities-title" class="site-heading">{{ content.capabilities.title }}</h2>
      <div class="site-about-capability-grid">
        <article v-for="(item, index) in capabilities" :key="item.id" class="site-about-capability">
          <span class="site-about-capability__index">0{{ index + 1 }}</span>
          <h3>{{ item.title }}</h3>
          <p>{{ item.description }}</p>
          <small>{{ item.technologies.slice(0, 4).join(' · ') }}</small>
        </article>
      </div>
    </section>

    <section class="site-timeline" aria-labelledby="about-timeline-title">
      <p class="site-kicker">{{ t('portfolio.about.experience') }}</p>
      <h2 id="about-timeline-title">{{ t('portfolio.about.experienceTitle') }}</h2>
      <ol class="site-timeline__items">
        <li v-for="entry in career" :key="entry.id" class="site-timeline__item">
          <span class="site-timeline__dot" aria-hidden="true" />
          <span class="site-timeline__period">{{ entry.period || '—' }}</span>
          <span class="site-timeline__title">{{ entry.title }} · {{ entry.organization }}</span>
          <span class="site-timeline__detail">{{ entry.summary }}</span>
        </li>
      </ol>
    </section>

    <section class="site-about-cta">
      <p>{{ content.philosophy.principles.at(-1)?.body }}</p>
      <div class="flex flex-wrap gap-3">
        <NuxtLink class="site-button site-button--secondary" to="/work">
          {{ t('portfolio.about.projects') }} <span aria-hidden="true" class="site-button__arrow">↗</span>
        </NuxtLink>
        <NuxtLink class="site-button site-button--primary" to="/experience">
          {{ t('portfolio.about.fullExperience') }} <span aria-hidden="true" class="site-button__arrow">↗</span>
        </NuxtLink>
      </div>
    </section>
  </div>
</template>
