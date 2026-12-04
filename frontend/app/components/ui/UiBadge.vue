<script setup lang="ts">
const {
  tone = 'neutral',
  dot = false,
} = defineProps<{
  tone?: 'teal' | 'blue' | 'violet' | 'neutral'
  dot?: boolean
}>()

const TONE_CLASSES = {
  teal: 'border-aurora-teal/20 bg-aurora-teal/10 text-aurora-teal',
  blue: 'border-aurora-blue/20 bg-aurora-blue/10 text-aurora-blue',
  violet: 'border-aurora-violet/20 bg-aurora-violet/10 text-aurora-violet',
  neutral: 'border-hairline bg-white/5 text-mist',
} as const
</script>

<template>
  <span
    :class="[
      'inline-flex items-center gap-2 rounded-full border px-3 py-1 font-aurora-mono text-[11px] font-bold uppercase tracking-wider',
      TONE_CLASSES[tone],
    ]"
  >
    <span v-if="dot" aria-hidden="true" class="h-1.5 w-1.5 rounded-full bg-current" />
    <slot />
  </span>
</template>
