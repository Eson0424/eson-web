<script setup lang="ts">
import type { LabSummary } from '~/types/lab'
import { statusTone } from '~/utils/aurora'

const { item, index } = defineProps<{
  item: LabSummary
  index: number
}>()

const { t } = useI18n()

const STICKER_CLASSES = {
  teal: 'bg-aurora-teal text-void',
  blue: 'bg-aurora-blue text-void',
  violet: 'bg-aurora-violet text-void',
  neutral: 'bg-fog text-void',
} as const

const STATUS_LABEL: Record<string, string> = {
  research: 'lab.status.research',
  prototype: 'lab.status.prototype',
  ongoing: 'lab.status.ongoing',
  paused: 'lab.status.paused',
}

const tone = computed(() => statusTone(item.status))
const statusLabel = computed(() => {
  const key = STATUS_LABEL[item.status]
  return key ? t(key) : item.status
})
</script>

<template>
  <article class="aurora-lab-card min-w-0">
    <div class="relative mb-8">
      <div class="aurora-experimental-num font-aurora-mono">
        {{ String(index + 1).padStart(2, '0') }}
      </div>
      <span
        :class="['aurora-sticker', STICKER_CLASSES[tone]]"
        :style="{ '--sticker-rotate': index % 2 === 0 ? '3deg' : '-3deg' }"
      >
        {{ statusLabel }}
      </span>
    </div>

    <h2 class="mb-4 text-2xl font-bold text-fog">{{ item.title }}</h2>
    <p class="mb-6 leading-relaxed text-mist">{{ item.summary }}</p>

    <div class="mb-6 flex flex-wrap gap-3">
      <span
        v-for="technology in item.technologies"
        :key="technology"
        class="font-aurora-mono text-[12px] text-haze"
      >
        #{{ technology }}
      </span>
    </div>

    <NuxtLink
      class="inline-flex min-h-11 items-center gap-2 font-semibold text-fog transition-colors hover:text-aurora-teal"
      :to="`/lab/${item.slug}`"
    >
      {{ t('lab.viewExperiment') }}
      <span aria-hidden="true">→</span>
    </NuxtLink>
  </article>
</template>
