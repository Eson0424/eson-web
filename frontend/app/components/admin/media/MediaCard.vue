<script setup lang="ts">
import type { AdminMediaItem } from '~/services/admin-media.service'
import { formatDimensions, formatFileSize, formatMediaDate, mediaDisplayName } from '~/utils/media'

const { item, selected = false } = defineProps<{
  item: AdminMediaItem
  selected?: boolean
}>()

const emit = defineEmits<{
  select: [item: AdminMediaItem]
}>()

const { t } = useI18n()

const previewFailed = ref(false)
const name = computed(() => mediaDisplayName(item))
const extension = computed(() => {
  const parts = name.value.split('.')
  return parts.length > 1 ? parts.at(-1)?.toUpperCase() ?? 'FILE' : 'FILE'
})
</script>

<template>
  <button
    :aria-label="t('admin.media.selectAria', { name })"
    :aria-selected="selected ? 'true' : 'false'"
    class="admin-media-tile w-full text-left"
    type="button"
    @click="emit('select', item)"
  >
    <div class="relative">
      <div class="admin-media-thumb">
        <img
          v-if="!previewFailed"
          :alt="item.alt || name"
          :src="item.url"
          decoding="async"
          loading="lazy"
          @error="previewFailed = true"
        >
        <AdminIcon v-else class="text-[#4f7e99]" name="image" :size="30" />
      </div>
      <span
        class="absolute left-2 top-2 grid size-4 place-items-center rounded-sm border"
        :class="selected ? 'border-[#4be4c4] bg-[#153c36] text-[#4be4c4]' : 'border-[#343b45] bg-[#080a0e] text-transparent'"
      >
        <AdminIcon name="check" :size="10" />
      </span>
    </div>
    <div class="flex items-center gap-2 border-t border-[#171b21] px-2.5 py-2.5">
      <div class="min-w-0 flex-1">
        <p class="truncate text-[10px] text-[#bfc4ca]">{{ name }}</p>
        <p class="mt-1 truncate font-mono text-[8px] text-[#555d67]">
          {{ formatFileSize(item.size) }} · {{ formatMediaDate(item.createdAt) }}
        </p>
      </div>
      <span class="rounded bg-[#122b29] px-1.5 py-1 font-mono text-[8px] text-[#4be4c4]">
        {{ extension }}
      </span>
    </div>
    <span class="sr-only">{{ formatDimensions(item.width, item.height) }}</span>
  </button>
</template>
