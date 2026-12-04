<script setup lang="ts">
import type { NuxtError } from '#app'

const { error } = defineProps<{
  error: NuxtError
}>()

const { locale, t } = useI18n()

const ERROR_LINKS = [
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
    <section class="aurora-wrap-narrow relative z-10 flex min-h-[70vh] flex-col justify-center py-20">
      <p class="font-aurora-mono text-xs uppercase tracking-[0.2em] text-aurora-teal">
        {{ statusCode }} / {{ isNotFound ? 'NOT_FOUND' : 'ERROR' }}
      </p>
      <h1 class="mt-6 text-5xl font-bold tracking-tight text-fog md:text-7xl">
        {{ title }}
      </h1>
      <p class="mt-6 max-w-xl text-lg leading-relaxed text-mist">{{ message }}</p>

      <div class="mt-10 flex flex-wrap gap-4">
        <UiButton size="lg" type="button" @click="backToHome">
          {{ t('error.backHome') }}
          <span aria-hidden="true">↗</span>
        </UiButton>
        <UiButton size="lg" to="/work" variant="secondary">
          {{ t('nav.work') }}
          <span aria-hidden="true">↗</span>
        </UiButton>
      </div>

      <nav class="mt-12 flex flex-wrap gap-6 font-aurora-mono text-xs uppercase tracking-widest text-haze">
        <NuxtLink v-for="link in ERROR_LINKS" :key="link.to" :to="link.to" class="hover:text-fog">
          {{ t(`error.${link.key}`) }} ↗
        </NuxtLink>
      </nav>
    </section>
  </NuxtLayout>
</template>
