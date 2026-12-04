<script setup lang="ts">
const { text } = defineProps<{
  text?: string
}>()
</script>

<template>
  <p class="font-aurora-mono text-[12px] uppercase tracking-[0.2em] text-haze">
    <slot>{{ text }}</slot>
  </p>
</template>
