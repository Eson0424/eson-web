<script setup lang="ts">
import type { CSSProperties } from 'vue'

const {
  as = 'div',
  delay = 0,
} = defineProps<{
  as?: string
  delay?: number
}>()

const style = computed<CSSProperties | undefined>(() =>
  delay > 0 ? ({ '--reveal-delay': `${delay}ms` } as CSSProperties) : undefined,
)
</script>

<template>
  <component :is="as" :style="style" data-reveal>
    <slot />
  </component>
</template>
