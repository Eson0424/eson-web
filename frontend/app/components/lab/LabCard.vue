<script setup lang="ts">
import type { CSSProperties } from 'vue'
import type { LabSummary } from '~/types/lab'

const { item, index } = defineProps<{
  item: LabSummary
  index: number
}>()

const { t, te } = useI18n()

const STICKER_VARIANTS = [
  { className: 'bg-aurora-teal text-void', rotate: '3deg' },
  { className: 'bg-aurora-violet text-void', rotate: '-4deg' },
  { className: 'bg-aurora-blue text-void', rotate: '2deg' },
  { className: 'bg-fog text-void', rotate: '-2deg' },
] as const

const stickerVariant = computed(() => STICKER_VARIANTS[index % STICKER_VARIANTS.length]!)
const stickerStyle = computed<CSSProperties>(
  () => ({ '--sticker-rotate': stickerVariant.value.rotate }) as CSSProperties,
)
const statusKey = computed(() => `lab.status.${item.status}`)
/** 未映射的状态不能把原始枚举漏到页面上：回退到通用文案。 */
const statusLabel = computed(() => (te(statusKey.value) ? t(statusKey.value) : t('lab.status.unknown')))
</script>

<template>
  <NuxtLink
    :to="`/lab/${item.slug}`"
    class="aurora-lab-card block min-w-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-aurora-teal"
  >
    <div class="aurora-lab-card__head">
      <div class="aurora-experimental-num font-aurora-mono">
        {{ String(index + 1).padStart(2, '0') }}
      </div>
      <span
        :class="['aurora-sticker', stickerVariant.className]"
        :style="stickerStyle"
      >
        {{ statusLabel }}
      </span>
    </div>

    <h2 class="aurora-lab-card__title">{{ item.title }}</h2>
    <p class="aurora-lab-card__summary">{{ item.summary }}</p>

    <div class="aurora-lab-card__tags">
      <span
        v-for="technology in item.technologies"
        :key="technology"
        class="aurora-lab-card__tag font-aurora-mono"
      >
        #{{ technology }}
      </span>
    </div>
  </NuxtLink>
</template>
