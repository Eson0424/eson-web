<script setup lang="ts">
import type { KnowledgeKind } from '~/services/knowledge-content.service'

definePageMeta({ layout: 'admin', middleware: 'admin-auth' })

const { t } = useI18n()
const route = useRoute()
const VALID_KINDS: KnowledgeKind[] = [
  'brand',
  'profile',
  'project',
  'service',
  'technology',
  'lab',
  'writing',
  'experience',
  'page',
]
const kind = computed(() => {
  const value = typeof route.query.kind === 'string' ? route.query.kind : ''
  return VALID_KINDS.includes(value as KnowledgeKind) ? (value as KnowledgeKind) : undefined
})

useSeoMeta({
  title: () => `${t('admin.contentSource.title')} — ESON`,
  robots: 'noindex, nofollow',
})
</script>

<template>
  <AdminKnowledgeContent :kind="kind" />
</template>
