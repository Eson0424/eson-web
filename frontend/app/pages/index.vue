<script setup lang="ts">
import {
  countExperienceYears,
  sortExperiences,
  splitHeadlineLines,
  statusTone,
} from '~/utils/aurora'
import { createPersonSchema, createWebsiteSchema, serializeJsonLd } from '~/utils/structured-data'

const { t, locale } = useI18n()
const runtimeConfig = useRuntimeConfig()
const generated = useGeneratedContent()

const content = computed(() => generated.value.home)
const { items: projects } = useWorkList()
const { items: experiences } = useExperienceList()
const { items: writings } = useWritingList()

const heroLines = computed(() => splitHeadlineLines(content.value.hero.headline))
const recentExperiences = computed(() =>
  sortExperiences(
    experiences.value.filter((item) => item.employmentType !== 'OTHER'),
  ).slice(0, 2),
)
const technologyGroups = computed(() => generated.value.technology.slice(0, 6))
const tickerWords = computed(() => [
  ...generated.value.technology.flatMap((group) => group.technologies).slice(0, 8),
  'Nuxt',
  'TypeScript',
])

const stats = computed(() => [
  {
    key: 'experience',
    label: t('home.statsExperience'),
    value: countExperienceYears(
      experiences.value.filter((item) => item.employmentType !== 'OTHER'),
    ),
    suffix: 'y+',
  },
  { key: 'projects', label: t('home.statsProjects'), value: projects.value.length, suffix: '' },
  { key: 'writing', label: t('home.statsWriting'), value: writings.value.length, suffix: '' },
  {
    key: 'focus',
    label: t('home.statsFocus'),
    value: content.value.intro.focusAreas.length,
    suffix: '',
  },
])

const VISUALS = [
  {
    background: 'linear-gradient(135deg, rgba(94, 234, 212, 0.12), transparent)',
    bar: 'border-aurora-teal/30 bg-aurora-teal/20',
  },
  {
    background: 'linear-gradient(135deg, rgba(96, 165, 250, 0.12), transparent)',
    bar: 'border-aurora-blue/30 bg-aurora-blue/20',
  },
  {
    background: 'linear-gradient(135deg, rgba(167, 139, 250, 0.12), transparent)',
    bar: 'border-aurora-violet/30 bg-aurora-violet/20',
  },
] as const

function visualFor(index: number) {
  return VISUALS[index % VISUALS.length] ?? VISUALS[0]
}

const canonicalUrl = computed(() => new URL('/', runtimeConfig.public.siteUrl).toString())
const pageTitle = computed(() => `${content.value.hero.kicker} — ESON`)
const description = computed(() => content.value.hero.lead)

const websiteJsonLd = computed(() =>
  createWebsiteSchema({
    name: 'ESON',
    url: canonicalUrl.value,
    description: description.value,
    inLanguage: locale.value,
  }),
)
const personJsonLd = computed(() =>
  createPersonSchema({
    name: 'ESON',
    jobTitle: content.value.hero.kicker,
    url: canonicalUrl.value,
    description: description.value,
  }),
)

useSeoMeta({
  title: () => pageTitle.value,
  description: () => description.value,
  ogTitle: () => pageTitle.value,
  ogDescription: () => description.value,
  ogType: 'website',
  ogUrl: () => canonicalUrl.value,
  ogLocale: () => (locale.value === 'zh-CN' ? 'zh_CN' : 'en_US'),
  twitterCard: 'summary_large_image',
  twitterTitle: () => pageTitle.value,
  twitterDescription: () => description.value,
})

useHead(() => ({
  link: [{ href: canonicalUrl.value, rel: 'canonical' }],
  script: [
    { type: 'application/ld+json', innerHTML: serializeJsonLd(websiteJsonLd.value) },
    { type: 'application/ld+json', innerHTML: serializeJsonLd(personJsonLd.value) },
  ],
}))
</script>

<template>
  <div class="relative">
    <div class="aurora-wrap relative z-10">
      <section class="grid grid-cols-1 items-center gap-12 py-16 md:grid-cols-2 md:gap-16 md:py-28">
        <UiReveal>
          <p class="mb-5 font-aurora-mono text-xs uppercase tracking-[0.2em] text-aurora-teal">
            {{ content.hero.kicker }}
          </p>
          <h1 class="mb-8 text-4xl font-bold leading-[1.1] tracking-tight md:text-5xl lg:text-6xl">
            <template v-for="(line, index) in heroLines" :key="index">
              <br v-if="index > 0">
              {{ line.before }}<span class="aurora-text">{{ line.accent }}</span>
            </template>
          </h1>
          <p class="mb-8 max-w-xl text-lg leading-relaxed text-mist">
            {{ content.hero.lead }}
          </p>
          <div class="mb-6 flex flex-wrap gap-4">
            <UiButton size="lg" :to="content.hero.primaryAction.to ?? '/work'">
              {{ content.hero.primaryAction.label }}
              <span aria-hidden="true">↗</span>
            </UiButton>
            <UiButton size="lg" to="/experience" variant="secondary">
              {{ t('home.viewExperience') }}
              <span aria-hidden="true">↗</span>
            </UiButton>
          </div>
          <UiBadge v-if="content.hero.availability" dot tone="teal">
            {{ content.hero.availability.label }}
          </UiBadge>
        </UiReveal>

        <UiReveal :delay="200">
          <div class="aurora-terminal">
            <div class="aurora-terminal__bar">
              <div class="aurora-terminal__dots">
                <span />
                <span />
                <span />
              </div>
              <span class="aurora-terminal__title">{{ t('home.terminalTitle') }}</span>
            </div>

            <div class="aurora-terminal__body">
              <div class="mb-6 flex gap-3">
                <span class="aurora-terminal__prompt">➜</span>
                <span>{{ t('home.terminalCommand') }}</span>
              </div>

              <div class="grid grid-cols-2 gap-x-8 gap-y-6">
                <div v-for="stat in stats" :key="stat.key">
                  <p class="aurora-stat__label">{{ stat.label }}</p>
                  <p class="aurora-stat__value">
                    <span :data-count="stat.value" :data-count-suffix="stat.suffix">
                      {{ stat.value }}{{ stat.suffix }}
                    </span>
                  </p>
                </div>
              </div>

              <div class="mt-6 border-t border-hairline pt-5">
                <p class="aurora-stack-label">{{ t('home.stackLabel') }}</p>
                <div class="aurora-stack-list">
                  <span
                    v-for="(technology, index) in generated.technology[0]?.technologies.slice(0, 6)"
                    :key="technology"
                  >
                    [0{{ index + 1 }}] {{ technology }}
                  </span>
                </div>
              </div>

              <div class="mt-6 flex items-center gap-2">
                <span class="aurora-terminal__prompt">➜</span>
                <span class="aurora-terminal__cursor" aria-hidden="true" />
              </div>
            </div>
          </div>
        </UiReveal>
      </section>
    </div>

    <TechTicker :words="tickerWords" />

    <div class="aurora-wrap relative z-10">
      <section id="work" class="scroll-mt-24 border-t border-hairline py-16 md:py-24">
        <WorkCarousel
          :eyebrow="t('home.featuredEyebrow')"
          :items="projects"
          :title="t('home.featuredTitle')"
        >
          <template #default="{ item, index }">
            <article class="grid items-center gap-8 rounded-[24px] border border-hairline bg-panel p-6 md:grid-cols-[1.2fr_1fr] md:gap-10 md:p-10">
              <div aria-hidden="true" class="overflow-hidden rounded-xl border border-hairline bg-void">
                <div class="flex items-center gap-2 border-b border-hairline px-4 py-3">
                  <span class="h-2.5 w-2.5 rounded-full bg-[#2D3139]" />
                  <span class="h-2.5 w-2.5 rounded-full bg-[#2D3139]" />
                  <span class="h-2.5 w-2.5 rounded-full bg-[#2D3139]" />
                  <span class="ml-3 font-aurora-mono text-[12px] text-haze">{{ item.slug }}.log</span>
                </div>
                <div
                  class="flex h-56 flex-col justify-end gap-2 p-6 md:h-64"
                  :style="{ background: visualFor(index).background }"
                >
                  <div class="h-9 rounded-lg border" :class="visualFor(index).bar" />
                  <div class="h-9 rounded-lg border opacity-70" :class="visualFor(index).bar" />
                  <div class="h-9 rounded-lg border opacity-40" :class="visualFor(index).bar" />
                </div>
              </div>

              <div>
                <div class="mb-4 flex flex-wrap items-center gap-3">
                  <span class="font-aurora-mono text-sm text-haze">
                    {{ String(index + 1).padStart(2, '0') }}
                  </span>
                  <span v-for="category in item.categories" :key="category" class="aurora-chip">
                    {{ category }}
                  </span>
                </div>
                <h3 class="mb-3 text-2xl font-semibold text-fog">{{ item.title }}</h3>
                <p class="mb-5 leading-relaxed text-mist">{{ item.summary }}</p>
                <div class="mb-6 flex flex-wrap gap-2">
                  <span v-for="technology in item.technologies.slice(0, 3)" :key="technology" class="aurora-chip">
                    {{ technology }}
                  </span>
                </div>
                <div class="flex flex-wrap items-center justify-between gap-4">
                  <UiBadge v-if="item.projectStatus" :tone="statusTone(item.projectStatus)" dot>
                    {{ item.projectStatus }}
                  </UiBadge>
                  <NuxtLink
                    class="inline-flex min-h-11 items-center gap-2 font-semibold text-fog transition-colors hover:text-aurora-teal"
                    :to="`/work/${item.slug}`"
                  >
                    {{ t('work.viewCaseStudy') }}
                    <span aria-hidden="true">→</span>
                  </NuxtLink>
                </div>
              </div>
            </article>
          </template>
        </WorkCarousel>
        <div class="mt-8 flex justify-end">
          <NuxtLink class="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-mist hover:text-fog" to="/work">
            {{ t('home.viewAllWork') }} <span aria-hidden="true">↗</span>
          </NuxtLink>
        </div>
      </section>

      <section id="capabilities" class="scroll-mt-24 border-t border-hairline py-16 md:py-24">
        <div class="mb-10 max-w-2xl">
          <p class="mb-3 font-aurora-mono text-xs uppercase tracking-[0.2em] text-haze">
            {{ content.capabilities.kicker }}
          </p>
          <h2 class="text-3xl font-bold text-fog md:text-4xl">{{ content.capabilities.title }}</h2>
          <p class="mt-4 text-lg leading-relaxed text-mist">{{ content.capabilities.lede }}</p>
        </div>

        <div class="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          <UiReveal
            v-for="(item, index) in content.capabilities.items"
            :key="item.id"
            :delay="index * 60"
          >
            <article class="aurora-card aurora-card--hover h-full">
              <p class="font-aurora-mono text-xs text-haze">{{ String(index + 1).padStart(2, '0') }}</p>
              <h3 class="mt-4 text-lg font-semibold text-fog">{{ item.title }}</h3>
              <p class="mt-3 text-sm leading-relaxed text-mist">{{ item.description }}</p>
              <div class="mt-5 flex flex-wrap gap-2">
                <span v-for="technology in item.technologies" :key="technology" class="aurora-chip">
                  {{ technology }}
                </span>
              </div>
            </article>
          </UiReveal>
        </div>
      </section>

      <section class="border-t border-hairline py-16 md:py-24">
        <div class="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <p class="mb-3 font-aurora-mono text-xs uppercase tracking-[0.2em] text-aurora-teal">
              {{ t('home.currentDirectionEyebrow') }}
            </p>
            <h2 class="text-3xl font-bold leading-tight text-fog md:text-4xl">
              <template v-for="(line, index) in content.intro.headline" :key="index">
                <br v-if="index > 0">
                {{ line }}
              </template>
            </h2>
          </div>
          <div class="rounded-[24px] border border-hairline bg-panel p-7 md:p-10">
            <p class="text-lg leading-relaxed text-mist">{{ content.intro.body }}</p>
            <div class="mt-7 flex flex-wrap gap-2">
              <span v-for="area in content.intro.focusAreas" :key="area" class="aurora-chip">
                {{ area }}
              </span>
            </div>
            <NuxtLink class="mt-8 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-fog hover:text-aurora-teal" to="/about">
              {{ t('home.aboutDirection') }} <span aria-hidden="true">→</span>
            </NuxtLink>
          </div>
        </div>
      </section>

      <section class="border-t border-hairline py-16 md:py-24">
        <div class="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p class="mb-3 font-aurora-mono text-xs uppercase tracking-[0.2em] text-haze">
              {{ t('home.recentExperience') }}
            </p>
            <h2 class="text-3xl font-bold text-fog md:text-4xl">{{ t('experience.listTitle') }}</h2>
          </div>
          <NuxtLink class="inline-flex min-h-11 items-center text-sm font-medium text-mist hover:text-fog" to="/experience">
            {{ t('common.viewAll') }} ↗
          </NuxtLink>
        </div>

        <div class="grid gap-6 md:grid-cols-2">
          <UiReveal
            v-for="(item, index) in recentExperiences"
            :key="item.id"
            :delay="index * 80"
            class="h-full"
          >
            <article class="aurora-card h-full">
              <p class="font-aurora-mono text-xs text-haze">{{ item.period }}</p>
              <h3 class="mt-4 text-xl font-semibold text-fog">{{ item.title }}</h3>
              <p v-if="item.organization" class="mt-1 text-sm text-mist">{{ item.organization }}</p>
              <p class="mt-4 text-sm leading-relaxed text-mist">{{ item.summary }}</p>
            </article>
          </UiReveal>
        </div>
      </section>

      <section class="border-t border-hairline py-16 md:py-24">
        <div class="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p class="mb-3 font-aurora-mono text-xs uppercase tracking-[0.2em] text-haze">
              {{ t('home.technologyEyebrow') }}
            </p>
            <h2 class="text-3xl font-bold text-fog md:text-4xl">{{ t('home.technologyTitle') }}</h2>
          </div>
          <NuxtLink class="inline-flex min-h-11 items-center text-sm font-medium text-mist hover:text-fog" to="/about">
            {{ t('home.viewCapabilities') }} ↗
          </NuxtLink>
        </div>

        <div class="grid gap-5 md:grid-cols-2">
          <article v-for="group in technologyGroups" :key="group.id" class="aurora-card">
            <div class="flex items-start justify-between gap-4">
              <div>
                <p class="font-aurora-mono text-xs uppercase tracking-widest text-aurora-teal">{{ group.category }}</p>
                <h3 class="mt-3 text-lg font-semibold text-fog">{{ group.name }}</h3>
              </div>
              <span class="font-aurora-mono text-xs text-haze">{{ group.technologies.length }}</span>
            </div>
            <p class="mt-3 text-sm leading-relaxed text-mist">{{ group.description }}</p>
            <div class="mt-5 flex flex-wrap gap-2">
              <span v-for="technology in group.technologies.slice(0, 5)" :key="technology" class="aurora-chip">
                {{ technology }}
              </span>
              <span v-if="group.technologies.length > 5" class="aurora-chip">
                +{{ group.technologies.length - 5 }}
              </span>
            </div>
          </article>
        </div>
      </section>

      <section class="border-t border-hairline py-16 md:py-24">
        <div class="overflow-hidden rounded-[24px] border border-hairline bg-panel p-8 md:p-12">
          <div class="grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
            <div>
              <p class="mb-3 font-aurora-mono text-xs uppercase tracking-[0.2em] text-aurora-teal">
                {{ t('home.contactEyebrow') }}
              </p>
              <h2 class="text-3xl font-bold leading-tight text-fog md:text-5xl">
                <template v-for="(line, index) in content.contact.headline" :key="index">
                  <br v-if="index > 0">
                  {{ line }}
                </template>
              </h2>
              <p class="mt-5 max-w-2xl text-lg leading-relaxed text-mist">{{ content.contact.body }}</p>
            </div>
            <UiButton :to="content.contact.action.to ?? '/contact'" shape="pill" size="lg">
              {{ content.contact.action.label }}
              <span aria-hidden="true">↗</span>
            </UiButton>
          </div>
          <div class="mt-8 flex flex-wrap gap-5 border-t border-hairline pt-6 text-sm">
            <a
              v-for="social in content.contact.socials"
              :key="social.label"
              :href="social.href"
              class="inline-flex min-h-11 items-center font-semibold text-fog hover:text-aurora-teal"
            >
              {{ social.label }} <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>
