<script setup lang="ts">
import type { AppLocale } from '~/types/locale'

const { locale, locales, setLocale, t } = useI18n()

const SHORT_LABELS: Record<AppLocale, string> = {
  'zh-CN': '中',
  'en-US': 'EN',
}

const items = computed(() =>
  (locales.value as Array<{ code: AppLocale; name?: string }>).map((item) => ({
    code: item.code,
    label: SHORT_LABELS[item.code] ?? item.name ?? item.code,
  })),
)
</script>

<template>
  <div
    :aria-label="t('a11y.languageSwitcherLabel')"
    class="site-locale"
    role="group"
  >
    <template v-for="(item, index) in items" :key="item.code">
      <span v-if="index > 0" aria-hidden="true" class="px-0.5 opacity-50">/</span>
      <button
        :aria-pressed="locale === item.code"
        :class="
          cn(locale === item.code && 'font-semibold')
        "
        type="button"
        @click="setLocale(item.code)"
      >
        {{ item.label }}
      </button>
    </template>
  </div>
</template>
