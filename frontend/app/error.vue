<script setup lang="ts">
import type { NuxtError } from '#app'

const { error } = defineProps<{
  error: NuxtError
}>()

const { locale, t } = useI18n()
const ERROR_LINKS = [
  { to: '/', key: 'backHome' },
  { to: '/work', key: 'work' },
  { to: '/lab', key: 'lab' },
  { to: '/writing', key: 'writing' },
] as const

const statusCode = computed(() => error?.statusCode ?? 500)
const isNotFound = computed(() => statusCode.value === 404)
const title = computed(() => (isNotFound.value ? t('error.notFoundTitle') : t('error.genericTitle')))
const message = computed(() => (isNotFound.value ? t('error.notFoundMessage') : t('error.genericMessage')))

function backToHome() {
  void clearError({ redirect: '/' })
}

useSeoMeta({
  title: () => `${statusCode.value} — ESON`,
  robots: 'noindex, nofollow',
})

useHead({
  htmlAttrs: { lang: () => locale.value },
})
</script>

<template>
  <NuxtLayout>
    <section class="site-error">
      <p class="site-kicker">{{ statusCode }} / {{ isNotFound ? 'NOT FOUND' : 'ERROR' }}</p>
      <h1>{{ title }}</h1>
      <p class="site-copy">{{ message }}</p>
      <button class="site-button site-button--primary" type="button" @click="backToHome">
        {{ t('error.backHome') }} <span aria-hidden="true" class="site-button__arrow">↗</span>
      </button>
      <nav class="site-error__links" :aria-label="t('nav.primaryLabel')">
        <NuxtLink v-for="link in ERROR_LINKS" :key="link.to" :to="link.to">{{ t(`error.${link.key}`) }} ↗</NuxtLink>
      </nav>
      </section>
  </NuxtLayout>
</template>
