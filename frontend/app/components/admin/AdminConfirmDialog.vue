<script setup lang="ts">
const props = withDefaults(defineProps<{
  open: boolean
  title: string
  description: string
  confirmLabel: string
  cancelLabel: string
  busy?: boolean
  error?: string | null
  danger?: boolean
}>(), {
  busy: false,
  error: null,
  danger: false,
})

const emit = defineEmits<{
  confirm: []
  close: []
}>()

const dialogRoot = useTemplateRef<HTMLElement>('dialogRoot')
const confirmButton = useTemplateRef<HTMLButtonElement>('confirmButton')
const { handleKeydown: trapFocus, rememberTrigger, restoreTrigger } = useDialogFocusTrap(
  () => dialogRoot.value,
)

watch(
  () => props.open,
  async (open) => {
    if (open) {
      rememberTrigger()
      await nextTick()
      confirmButton.value?.focus()
      return
    }

    restoreTrigger()
  },
  { immediate: true },
)

onMounted(() => document.addEventListener('keydown', handleKeydown, true))
onBeforeUnmount(() => {
  document.removeEventListener('keydown', handleKeydown, true)
  if (props.open) restoreTrigger()
})

function handleKeydown(event: KeyboardEvent) {
  if (!props.open) return
  if (event.key === 'Escape' && !props.busy) {
    emit('close')
    return
  }
  trapFocus(event)
}
</script>

<template>
  <Teleport to="body">
    <Transition name="menu">
      <div
        v-if="open"
        ref="dialogRoot"
        aria-modal="true"
        class="admin-dialog-backdrop fixed inset-0 z-[var(--z-modal)] flex items-center justify-center bg-black/75 p-5"
        role="dialog"
        :aria-labelledby="`${title.replace(/\s+/g, '-')}-dialog-title`"
      >
        <div class="admin-panel w-full max-w-[430px] p-6">
          <p class="admin-kicker">CONFIRM ACTION</p>
          <h2
            :id="`${title.replace(/\s+/g, '-')}-dialog-title`"
            class="mt-2 text-xl font-semibold text-white"
          >
            {{ title }}
          </h2>
          <p class="mt-3 text-xs leading-5 text-[#8e959e]">{{ description }}</p>
          <p v-if="error" class="mt-3 text-xs text-[#ff7c84]" role="alert">{{ error }}</p>
          <div class="mt-6 flex justify-end gap-2">
            <AppButton :disabled="busy" variant="secondary" @click="emit('close')">
              {{ cancelLabel }}
            </AppButton>
            <button
              ref="confirmButton"
              :aria-busy="busy ? 'true' : undefined"
              :class="
                danger
                  ? 'border-[#6b2930] bg-[#2b1014] text-[#ff8e95] hover:bg-[#351319]'
                  : ''
              "
              class="inline-flex min-h-10 items-center justify-center rounded border px-4 text-xs font-medium"
              :disabled="busy"
              type="button"
              @click="emit('confirm')"
            >
              {{ confirmLabel }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
