<script setup lang="ts">
import { splitHeadlineLines } from '~/utils/aurora'
import { createPersonSchema, serializeJsonLd } from '~/utils/structured-data'

const { t, locale } = useI18n()
const runtimeConfig = useRuntimeConfig()
const { content } = useAboutContent()

const heroLines = computed(() => splitHeadlineLines(content.value.hero.headline))
const principles = computed(() =>
  content.value.philosophy.principles.filter((principle) => principle.id !== 'principle-now'),
)
const currentDirection = computed(() =>
  content.value.philosophy.principles.find((principle) => principle.id === 'principle-now'),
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
  script: [{ type: 'application/ld+json', innerHTML: serializeJsonLd(personJsonLd.value) }],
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

    <section>
      <div class="mb-8 grid gap-4 border-b border-hairline pb-6 md:grid-cols-[220px_1fr] md:gap-12">
        <p class="font-aurora-mono text-sm font-bold uppercase tracking-widest text-haze">
          {{ t('about.journeyLabel') }}
        </p>
        <div>
          <h2 class="text-2xl font-semibold text-fog">{{ content.profile.title }}</h2>
          <p v-if="content.profile.lede" class="mt-3 max-w-2xl leading-relaxed text-mist">
            {{ content.profile.lede }}
          </p>
        </div>
      </div>
      <div class="grid gap-6 md:grid-cols-2">
        <article v-for="(area, index) in content.profile.areas" :key="area.id" class="aurora-card">
          <p class="font-aurora-mono text-xs text-haze">{{ String(index + 1).padStart(2, '0') }}</p>
          <h3 class="mt-3 text-lg font-semibold text-fog">{{ area.label }}</h3>
          <p class="mt-2 text-sm leading-relaxed text-mist">{{ area.description }}</p>
        </article>
      </div>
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
          <div v-for="(principle, index) in principles" :key="principle.id">
            <p class="mb-2 font-aurora-mono text-xs uppercase tracking-wider text-haze">
              {{ String(index + 1).padStart(2, '0') }}. {{ principle.title }}
            </p>
            <p class="leading-relaxed text-mist">{{ principle.body }}</p>
          </div>
        </div>
      </div>
    </section>

    <section v-if="currentDirection" class="mt-16 md:mt-24">
      <div class="grid gap-8 rounded-[24px] border border-aurora-teal/25 bg-aurora-teal/[0.04] p-8 md:grid-cols-[220px_1fr] md:gap-12 md:p-12">
        <p class="font-aurora-mono text-xs uppercase tracking-[0.2em] text-aurora-teal">
          {{ t('about.currentDirectionEyebrow') }}
        </p>
        <div>
          <h2 class="text-2xl font-bold text-fog">{{ currentDirection.title }}</h2>
          <p class="mt-4 text-lg leading-relaxed text-mist">{{ currentDirection.body }}</p>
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

    <section class="mt-16 border-t border-hairline pt-10">
      <div class="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 class="text-xl font-semibold text-fog">{{ content.cta.title }}</h2>
          <p v-if="content.cta.lede" class="mt-2 text-sm leading-relaxed text-mist">{{ content.cta.lede }}</p>
        </div>
        <UiButton :to="content.cta.actions[0]?.to ?? '/contact'" variant="secondary">
          {{ content.cta.actions[0]?.label ?? t('about.ctaAction') }}
          <span aria-hidden="true">↗</span>
        </UiButton>
      </div>
    </section>
  </div>
</template>
