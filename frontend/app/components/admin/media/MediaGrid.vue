<script setup lang="ts">
import type { AdminMediaItem } from '~/services/admin-media.service'

const { items, selectedId = null } = defineProps<{
  items: AdminMediaItem[]
  selectedId?: string | null
}>()

const emit = defineEmits<{
  select: [item: AdminMediaItem]
}>()
</script>

<template>
  <ul class="grid list-none gap-3 tablet:grid-cols-2 desktop:grid-cols-3 wide:grid-cols-4">
    <li v-for="item in items" :key="item.id">
      <MediaCard :item="item" :selected="item.id === selectedId" @select="emit('select', $event)" />
    </li>
  </ul>
</template>
