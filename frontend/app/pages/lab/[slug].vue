<script setup lang="ts">
import { statusTone } from '~/utils/aurora'
import { createBreadcrumbSchema, createCreativeWorkSchema } from '~/utils/structured-data'

const route = useRoute()
const { t, locale } = useI18n()
const runtimeConfig = useRuntimeConfig()
const slug = computed(() => String(route.params.slug ?? ''))
const labData = useLabDetail(slug)
await labData
const { experiment, notFound } = labData

if (notFound.value) {
  throw createError({
    statusCode: 404,
    statusMessage: t('lab.notFoundTitle'),
    message: t('lab.notFoundMessage'),
    fatal: true,
  })
}

const detail = experiment.value

if (!detail) {
  throw createError({
    statusCode: 500,
    statusMessage: t('states.errorLab'),
    message: t('states.errorHint'),
    fatal: true,
  })
}

const { items } = useLabList()
const tone = computed(() => statusTone(detail.status))
const statusLabel = computed(() => t(`lab.status.${detail.status}`))
const nextExperiment = computed(() => {
  const index = items.value.findIndex((item) => item.slug === detail.slug)
  return index >= 0 && items.value.length > 1 ? items.value[(index + 1) % items.value.length] : null
})

const pageTitle = computed(() => detail.seoTitle ?? `${detail.title} — ESON`)
const description = computed(() => detail.seoDescription ?? detail.summary)
const canonicalUrl = computed(() =>
  new URL(`/lab/${detail.slug}`, runtimeConfig.public.siteUrl).toString(),
)

const schema = computed(() =>
  createCreativeWorkSchema({
    type: 'CreativeWork',
    name: detail.title,
    description: description.value,
    url: canonicalUrl.value,
    inLanguage: locale.value,
    siteUrl: runtimeConfig.public.siteUrl,
    datePublished: detail.publishedAt,
    keywords: detail.technologies,
    section: detail.categories[0],
  }),
)
const breadcrumbSchema = computed(() =>
  createBreadcrumbSchema(runtimeConfig.public.siteUrl, [
    { name: t('nav.home'), path: '/' },
    { name: t('nav.lab'), path: '/lab' },
    { name: detail.title, path: `/lab/${detail.slug}` },
  ]),
)

useSeoMeta({
  title: () => pageTitle.value,
  description: () => description.value,
  ogTitle: () => pageTitle.value,
  ogDescription: () => description.value,
  ogType: 'article',
  ogUrl: () => canonicalUrl.value,
  ogLocale: () => (locale.value === 'zh-CN' ? 'zh_CN' : 'en_US'),
  twitterCard: 'summary_large_image',
  twitterTitle: () => pageTitle.value,
  twitterDescription: () => description.value,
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
  <article class="aurora-wrap-narrow relative z-10 pb-10">
    <header class="py-14 md:py-24">
      <NuxtLink
        class="inline-flex min-h-6 items-center gap-2 font-aurora-mono text-xs uppercase tracking-widest text-haze transition-colors hover:text-fog"
        to="/lab"
      >
        ← {{ t('lab.backToLab') }}
      </NuxtLink>

      <div class="mt-8 flex flex-wrap items-center gap-4">
        <span class="font-aurora-mono text-xs uppercase tracking-widest text-haze">
          {{ detail.categories.join(' / ') }} · {{ detail.year ?? '—' }}
        </span>
        <UiBadge :tone="tone" dot>{{ statusLabel }}</UiBadge>
      </div>

      <h1 class="mt-6 text-4xl font-bold leading-[1.05] tracking-tight text-fog md:text-6xl">
        {{ detail.title }}
      </h1>
      <p v-if="detail.subtitle" class="mt-4 text-xl leading-relaxed text-mist">
        {{ detail.subtitle }}
      </p>
      <p class="mt-6 max-w-2xl leading-relaxed text-mist">{{ detail.summary }}</p>

      <div class="mt-8 flex flex-wrap gap-2">
        <span v-for="technology in detail.technologies" :key="technology" class="aurora-chip">
          {{ technology }}
        </span>
      </div>

      <div class="mt-8 flex flex-wrap gap-5 text-sm">
        <a
          v-if="detail.projectUrl"
          :href="detail.projectUrl"
          class="inline-flex min-h-6 items-center gap-2 font-semibold text-fog hover:text-aurora-teal"
          rel="noopener noreferrer"
          target="_blank"
        >
          {{ t('lab.linkProject') }} <span aria-hidden="true">↗</span>
        </a>
        <a
          v-if="detail.githubUrl"
          :href="detail.githubUrl"
          class="inline-flex min-h-6 items-center gap-2 font-semibold text-fog hover:text-aurora-teal"
          rel="noopener noreferrer"
          target="_blank"
        >
          {{ t('common.github') }} <span aria-hidden="true">↗</span>
        </a>
        <a
          v-if="detail.demoUrl"
          :href="detail.demoUrl"
          class="inline-flex min-h-6 items-center gap-2 font-semibold text-fog hover:text-aurora-teal"
          rel="noopener noreferrer"
          target="_blank"
        >
          {{ t('common.demo') }} <span aria-hidden="true">↗</span>
        </a>
      </div>
    </header>

    <section
      v-for="(section, index) in detail.sections"
      :key="section.id"
      class="border-t border-hairline py-10 md:py-14"
    >
      <div class="grid gap-6 md:grid-cols-[180px_1fr] md:gap-12">
        <header>
          <p class="font-aurora-mono text-xs text-haze">
            {{ String(index + 1).padStart(2, '0') }}
          </p>
          <h2 class="mt-2 text-sm font-semibold uppercase tracking-[0.16em] text-mist">
            {{ section.title }}
          </h2>
        </header>

        <div class="space-y-4 leading-relaxed text-mist">
          <p v-for="paragraph in section.paragraphs" :key="paragraph">{{ paragraph }}</p>

          <ul v-if="section.bullets?.length" class="list-disc space-y-2 pl-5">
            <li v-for="bullet in section.bullets" :key="bullet">{{ bullet }}</li>
          </ul>

          <div v-if="section.kind === 'technology'" class="flex flex-wrap gap-2 pt-2">
            <span v-for="technology in detail.technologies" :key="technology" class="aurora-chip">
              {{ technology }}
            </span>
          </div>
        </div>
      </div>
    </section>

    <section v-if="detail.gallery.length" class="border-t border-hairline py-10 md:py-14">
      <h2 class="mb-6 text-sm font-semibold uppercase tracking-[0.16em] text-mist">
        {{ t('lab.gallery') }}
      </h2>
      <div class="grid gap-4 md:grid-cols-2">
        <figure
          v-for="item in detail.gallery"
          :key="item.id"
          class="overflow-hidden rounded-xl border border-hairline bg-panel"
        >
          <img
            v-if="item.media"
            :alt="item.media.alt || item.caption"
            :src="item.media.src"
            loading="lazy"
          >
          <figcaption class="px-4 py-3 text-xs text-mist">{{ item.caption }}</figcaption>
        </figure>
      </div>
    </section>

    <nav class="border-t border-hairline py-10">
      <NuxtLink
        v-if="nextExperiment"
        :to="`/lab/${nextExperiment.slug}`"
        class="aurora-card aurora-card--hover block"
      >
        <p class="font-aurora-mono text-[12px] uppercase tracking-widest text-haze">
          {{ t('lab.nextExperiment') }} →
        </p>
        <p class="mt-3 text-lg font-semibold text-fog">{{ nextExperiment.title }}</p>
      </NuxtLink>
      <NuxtLink v-else class="inline-flex min-h-6 items-center text-sm font-semibold text-fog hover:text-aurora-teal" to="/lab">
        ← {{ t('lab.backToLab') }}
      </NuxtLink>
    </nav>
  </article>
</template>
