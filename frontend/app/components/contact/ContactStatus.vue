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
    :class="[
      'border-l-2 px-4 py-3',
      isAlert ? 'border-terminal-red bg-terminal-red/5' : 'border-hairline bg-white/[0.02]',
    ]"
    :role="isAlert ? 'alert' : 'status'"
  >
    <p class="text-sm text-fog">
      <span
        aria-hidden="true"
        :class="['mr-2 font-aurora-mono', isAlert ? 'text-terminal-red' : 'text-aurora-teal']"
      >
        {{ config.marker }}
      </span>
      {{ t(config.messageKey) }}
    </p>
    <p v-if="status === 'idle'" class="mt-1 pl-5 text-xs text-mist">{{ integrationNote }}</p>
  </div>
</template>
