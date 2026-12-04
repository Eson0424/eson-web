<script setup lang="ts">
import type { ContactFormStatus } from '~/types/contact'

const { status, integrationNote } = defineProps<{
  status: ContactFormStatus
  integrationNote: string
  errorCode?: string | null
}>()

const { t } = useI18n()

const STATUS_CONFIG = {
  idle: { marker: '·', messageKey: 'contact.status.idle' },
  invalid: { marker: '!', messageKey: 'contact.status.invalid' },
  submitting: { marker: '…', messageKey: 'contact.status.submitting' },
  success: { marker: '✓', messageKey: 'contact.status.success' },
  error: { marker: '!', messageKey: 'contact.status.error' },
} as const

const config = computed(() => STATUS_CONFIG[status])
const isAlert = computed(() => status === 'invalid' || status === 'error')
</script>

<template>
  <div
    :aria-live="isAlert ? 'assertive' : 'polite'"
    :class="
      cn(
        'border-l-2 px-4 py-2',
        isAlert ? 'border-accent bg-accent-soft/60' : 'border-line bg-background-secondary/50',
      )
    "
    :role="isAlert ? 'alert' : 'status'"
  >
    <p class="type-small text-ink">
      <span aria-hidden="true" class="mr-2 font-mono text-accent">{{ config.marker }}</span>
      {{ t(config.messageKey) }}
    </p>
    <p v-if="status === 'idle'" class="type-small mt-1 pl-5 text-ink-muted">{{ integrationNote }}</p>
  </div>
</template>
