<script setup lang="ts">
defineProps<{
  title: string
  kicker?: string
  description?: string
}>()
</script>

<template>
  <header class="admin-page-heading">
    <div>
      <p v-if="kicker" class="admin-kicker">{{ kicker }}</p>
      <h1 class="admin-page-title">{{ title }}</h1>
      <p v-if="description" class="mt-2 max-w-[720px] text-xs leading-5 text-[#737b87]">
        {{ description }}
      </p>
    </div>
    <div v-if="$slots.actions" class="flex shrink-0 flex-wrap items-center gap-2">
      <slot name="actions" />
    </div>
  </header>
</template>
