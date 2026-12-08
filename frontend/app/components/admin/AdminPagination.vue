<script setup lang="ts">
const props = defineProps<{
  page: number
  totalPages: number
  total: number
  label: string
}>()

const emit = defineEmits<{
  change: [page: number]
}>()

const pages = computed(() => {
  if (props.totalPages <= 5) {
    return Array.from({ length: props.totalPages }, (_, index) => index + 1)
  }

  const start = Math.max(1, Math.min(props.page - 2, props.totalPages - 4))
  return Array.from({ length: 5 }, (_, index) => start + index)
})
</script>

<template>
  <nav :aria-label="label" class="flex flex-wrap items-center justify-between gap-3">
    <p class="font-mono text-[10px] tracking-[.06em] text-[#5c636d]">
      PAGE {{ page }} / {{ Math.max(totalPages, 1) }} · {{ total }} ITEMS
    </p>
    <div class="flex items-center gap-1">
      <button
        :disabled="page <= 1"
        aria-label="Previous page"
        class="admin-icon-button disabled:cursor-not-allowed disabled:opacity-35"
        type="button"
        @click="emit('change', page - 1)"
      >
        <AdminIcon name="chevron-left" :size="14" />
      </button>
      <button
        v-for="value in pages"
        :key="value"
        :aria-current="value === page ? 'page' : undefined"
        class="grid size-8 place-items-center rounded border text-[11px] transition-colors"
        :class="
          value === page
            ? 'border-[#34424a] bg-[#11171c] text-white'
            : 'border-transparent text-[#68707a] hover:border-[#242a32] hover:text-white'
        "
        type="button"
        @click="emit('change', value)"
      >
        {{ value }}
      </button>
      <button
        :disabled="page >= totalPages"
        aria-label="Next page"
        class="admin-icon-button disabled:cursor-not-allowed disabled:opacity-35"
        type="button"
        @click="emit('change', page + 1)"
      >
        <AdminIcon name="chevron-right" :size="14" />
      </button>
    </div>
  </nav>
</template>
