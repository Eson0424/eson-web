<script setup lang="ts">
import { sortExperiences, splitHeadlineLines } from '~/utils/aurora'
import { createPersonSchema } from '~/utils/structured-data'

const { t, locale } = useI18n()
const runtimeConfig = useRuntimeConfig()
const { content } = useAboutContent()
const { items: experiences } = useExperienceList()

const heroLines = computed(() => splitHeadlineLines(content.value.hero.headline))
const career = computed(() =>
  sortExperiences(experiences.value.filter((item) => item.employmentType !== 'OTHER')),
)

const canonicalUrl = computed(() => new URL('/about', runtimeConfig.public.siteUrl).toString())
const pageTitle = computed(() => `${t('about.pageTitle')} — ESON`)
const description = computed(() => content.value.hero.lead)
const personJsonLd = computed(() =>
  createPersonSchema({
    name: 'ESON',
    jobTitle: content.value.hero.headline.join(' '),
    url: canonicalUrl.value,
    description: description.value,
  }),
)

useSeoMeta({
  title: () => pageTitle.value,
  description: () => description.value,
  ogTitle: () => pageTitle.value,
  ogDescription: () => description.value,
  ogType: 'profile',
  ogUrl: () => canonicalUrl.value,
  twitterCard: 'summary_large_image',
  twitterTitle: () => pageTitle.value,
  twitterDescription: () => description.value,
})

useHead(() => ({
  link: [{ href: canonicalUrl.value, rel: 'canonical' }],
  script: [{ type: 'application/ld+json', innerHTML: JSON.stringify(personJsonLd.value) }],
}))
</script>

<template>
  <div class="aurora-wrap-narrow relative z-10 pb-10">
    <header class="py-16 md:py-28">
      <p class="mb-6 font-aurora-mono text-xs uppercase tracking-[0.2em] text-aurora-teal">
        {{ content.hero.kicker }}
      </p>
      <h1 class="text-4xl font-bold leading-[1.05] tracking-tight text-fog md:text-6xl">
        <template v-for="(line, index) in heroLines" :key="index">
          <br v-if="index > 0">
          {{ line.before }}<span class="aurora-text">{{ line.accent }}</span>
        </template>
      </h1>
      <p class="mt-8 max-w-3xl text-lg leading-relaxed text-mist md:text-xl">
        {{ content.hero.lead }}
      </p>
    </header>

    <section class="grid gap-10 lg:grid-cols-[220px_1fr] lg:gap-12">
      <div>
        <h2 class="font-aurora-mono text-sm font-bold uppercase tracking-widest text-haze lg:sticky lg:top-32">
          {{ t('about.journeyLabel') }}
        </h2>
      </div>
      <StoryTimeline :items="career" />
    </section>

    <section class="mt-24 md:mt-32">
      <div class="rounded-[24px] border border-hairline bg-panel p-8 md:p-12">
        <p class="mb-3 font-aurora-mono text-xs uppercase tracking-[0.2em] text-aurora-teal">
          {{ t('about.philosophyEyebrow') }}
        </p>
        <h2 class="text-3xl font-bold text-fog">{{ content.philosophy.title }}</h2>
        <p v-if="content.philosophy.lede" class="mt-3 max-w-2xl leading-relaxed text-mist">
          {{ content.philosophy.lede }}
        </p>

        <div class="mt-10 grid gap-8 md:grid-cols-2">
          <div v-for="(principle, index) in content.philosophy.principles" :key="principle.id">
            <p class="mb-2 font-aurora-mono text-xs uppercase tracking-wider text-haze">
              {{ String(index + 1).padStart(2, '0') }}. {{ principle.title }}
            </p>
            <p class="leading-relaxed text-mist">{{ principle.body }}</p>
          </div>
        </div>
      </div>
    </section>

    <section class="mt-24 md:mt-32">
      <p class="mb-3 font-aurora-mono text-xs uppercase tracking-[0.2em] text-haze">
        {{ t('about.capabilitiesEyebrow') }}
      </p>
      <h2 class="text-3xl font-bold text-fog">{{ content.capabilities.title }}</h2>
      <p v-if="content.capabilities.lede" class="mt-3 max-w-2xl leading-relaxed text-mist">
        {{ content.capabilities.lede }}
      </p>

      <div class="mt-10 grid gap-6 md:grid-cols-2">
        <article
          v-for="(item, index) in content.capabilities.items"
          :key="item.id"
          class="aurora-card"
        >
          <p class="font-aurora-mono text-xs text-haze">{{ String(index + 1).padStart(2, '0') }}</p>
          <h3 class="mt-3 text-lg font-semibold text-fog">{{ item.title }}</h3>
          <p class="mt-2 text-sm leading-relaxed text-mist">{{ item.description }}</p>
          <div v-if="item.technologies.length" class="mt-4 flex flex-wrap gap-2">
            <span v-for="technology in item.technologies" :key="technology" class="aurora-chip">
              {{ technology }}
            </span>
          </div>
        </article>
      </div>
    </section>
  </div>
</template>
