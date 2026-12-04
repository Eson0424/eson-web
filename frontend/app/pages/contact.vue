<script setup lang="ts">
import { splitHeadlineLines } from '~/utils/aurora'

const { t, locale } = useI18n()
const runtimeConfig = useRuntimeConfig()
const { content, fields } = useContactContent()

const heroLines = computed(() => splitHeadlineLines(content.value.hero.headline))
const canonicalUrl = computed(() => new URL('/contact', runtimeConfig.public.siteUrl).toString())
const pageTitle = computed(() => `${t('contact.pageTitle')} — ESON`)
const description = computed(() => content.value.hero.lead)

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
  htmlAttrs: { lang: () => locale.value },
}))
</script>

<template>
  <div class="aurora-wrap-narrow relative z-10 pb-10">
    <header class="py-16 md:py-28">
      <p class="mb-5 font-aurora-mono text-xs uppercase tracking-[0.2em] text-aurora-teal">
        {{ content.hero.kicker }}
      </p>
      <h1 class="text-4xl font-bold leading-[1.05] tracking-tight text-fog md:text-6xl">
        <template v-for="(line, index) in heroLines" :key="index">
          <br v-if="index > 0">
          {{ line.before }}<span class="aurora-text">{{ line.accent }}</span>
        </template>
      </h1>
      <p class="mt-8 max-w-2xl text-lg leading-relaxed text-mist">
        {{ content.hero.lead }}
      </p>
    </header>

    <div class="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
      <aside>
        <h2 class="font-aurora-mono text-xs uppercase tracking-[0.2em] text-haze">
          {{ content.methods.title }}
        </h2>
        <p class="mt-4 leading-relaxed text-mist">{{ content.methods.lede }}</p>

        <ul class="mt-8 space-y-4">
          <li v-for="channel in content.methods.channels" :key="channel.id" class="border-t border-hairline pt-4">
            <p class="font-aurora-mono text-[12px] uppercase tracking-widest text-haze">{{ channel.label }}</p>
            <a
              v-if="channel.href"
              :href="channel.href"
              class="mt-1 inline-block text-lg font-semibold text-fog hover:text-aurora-teal"
            >
              {{ channel.value ?? channel.href }} ↗
            </a>
            <p v-else-if="channel.value" class="mt-1 text-lg font-semibold text-fog">{{ channel.value }}</p>
          </li>
        </ul>

        <div class="aurora-card mt-10">
          <p class="font-aurora-mono text-[12px] uppercase tracking-widest text-aurora-teal">
            {{ t('contact.methodsLabel') }}
          </p>
          <p class="mt-3 text-sm leading-relaxed text-mist">{{ content.integrationNote }}</p>
        </div>
      </aside>

      <section class="aurora-card">
        <h2 class="text-2xl font-semibold text-fog">{{ content.form.title }}</h2>
        <p v-if="content.form.lede" class="mt-2 text-sm leading-relaxed text-mist">{{ content.form.lede }}</p>

        <div class="mt-8">
          <ContactForm
            :fields="fields"
            :integration-note="content.integrationNote"
            :submit-label="content.form.submitLabel"
          />
        </div>
      </section>
    </div>
  </div>
</template>
