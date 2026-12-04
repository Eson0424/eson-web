<script setup lang="ts">
const { label, value, hint } = defineProps<{
  label: string
  value: number
  hint?: string
}>()
</script>

<template>
  <div class="flex min-h-52 flex-col justify-between py-6">
    <p class="type-meta text-ink-muted">{{ label }}</p>
    <p class="type-number text-[clamp(3rem,5vw,4.5rem)] font-semibold leading-none text-ink">{{ String(value).padStart(2, '0') }}</p>
    <p v-if="hint" class="type-meta text-acid">{{ hint }}</p>
  </div>
</template>
