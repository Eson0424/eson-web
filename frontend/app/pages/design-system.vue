<script setup lang="ts">
const { t } = useI18n()
const modalOpen = ref(false)
const modalPanel = useTemplateRef<HTMLElement>('modalPanel')
const tooltipOpen = ref(false)
const toastVisible = ref(false)
const buttonLoading = ref(false)
let toastTimer: ReturnType<typeof setTimeout> | null = null
let buttonTimer: ReturnType<typeof setTimeout> | null = null
const focusTrap = useDialogFocusTrap(() => modalPanel.value)

function openModal() {
  focusTrap.rememberTrigger()
  modalOpen.value = true
  nextTick(() => {
    modalPanel.value?.querySelector<HTMLElement>('button, a[href]')?.focus()
  })
}

function closeModal() {
  if (!modalOpen.value) return
  modalOpen.value = false
  nextTick(focusTrap.restoreTrigger)
}

function handleModalKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    event.preventDefault()
    closeModal()
    return
  }

  focusTrap.handleKeydown(event)
}

function showToast() {
  toastVisible.value = true
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toastVisible.value = false
  }, 3500)
}

function simulateButtonAction() {
  if (buttonLoading.value) return
  buttonLoading.value = true
  buttonTimer = setTimeout(() => {
    buttonLoading.value = false
  }, 900)
}

watch(modalOpen, (open) => {
  if (import.meta.client) document.body.style.overflow = open ? 'hidden' : ''
})

onBeforeUnmount(() => {
  if (toastTimer) clearTimeout(toastTimer)
  if (buttonTimer) clearTimeout(buttonTimer)
  if (import.meta.client) document.body.style.overflow = ''
})

const COLORS = [
  { name: 'Void', value: '#0B0D12', varName: '--color-void' },
  { name: 'Panel', value: '#10131A', varName: '--color-panel' },
  { name: 'Raised', value: '#1A1D24', varName: '--color-raised' },
  { name: 'Fog', value: '#E8ECF1', varName: '--color-fog' },
  { name: 'Mist', value: '#A3ADBB', varName: '--color-mist' },
  { name: 'Haze', value: '#7C8796', varName: '--color-haze' },
  { name: 'Aurora Teal', value: '#5EEAD4', varName: '--color-aurora-teal' },
  { name: 'Aurora Blue', value: '#60A5FA', varName: '--color-aurora-blue' },
  { name: 'Aurora Violet', value: '#A78BFA', varName: '--color-aurora-violet' },
] as const

const SPACING = [4, 8, 12, 16, 24, 32, 48, 64] as const

const NAV_GROUPS = [
  {
    labelKey: 'designSystem.principles',
    links: [
      { id: 'principles', key: 'designSystem.principles' },
      { id: 'colors', key: 'designSystem.colors' },
      { id: 'spacing', key: 'designSystem.spacing' },
    ],
  },
  {
    labelKey: 'designSystem.components',
    links: [
      { id: 'buttons', key: 'designSystem.buttons' },
      { id: 'inputs', key: 'designSystem.inputs' },
      { id: 'cards', key: 'designSystem.cards' },
      { id: 'modal', key: 'designSystem.modal' },
    ],
  },
  {
    labelKey: 'designSystem.feedback',
    links: [
      { id: 'tooltip', key: 'designSystem.tooltip' },
      { id: 'toast', key: 'designSystem.toast' },
    ],
  },
] as const

useSeoMeta({
  title: 'ESON Design System',
  description: 'Dark Aurora design tokens and components.',
  robots: 'noindex, nofollow',
})
</script>

<template>
  <div class="aurora-wrap grid gap-12 py-14 lg:grid-cols-[240px_1fr] lg:gap-16 lg:py-20">
    <aside class="aurora-design-sidebar lg:sticky lg:top-28 lg:self-start">
      <p class="mb-6 font-aurora-mono text-[12px] uppercase tracking-[0.2em] text-aurora-teal">
        ESON / DESIGN SYSTEM · {{ t('designSystem.version') }}
      </p>

      <div v-for="group in NAV_GROUPS" :key="group.labelKey" class="mb-8">
        <p class="mb-2 font-aurora-mono text-[12px] uppercase tracking-widest text-haze">
          {{ t(group.labelKey) }}
        </p>
        <a v-for="link in group.links" :key="link.id" :href="`#${link.id}`" class="aurora-design-link">
          {{ t(link.key) }}
        </a>
      </div>

      <UiButton class="mt-2" size="sm" to="/" variant="secondary">
        {{ t('designSystem.backHome') }}
      </UiButton>
    </aside>

    <main class="min-w-0">
      <header class="mb-14">
        <h1 class="text-4xl font-bold tracking-tight text-fog md:text-5xl">{{ t('designSystem.title') }}</h1>
        <p class="mt-4 max-w-2xl leading-relaxed text-mist">{{ t('designSystem.principlesBody') }}</p>
      </header>

      <section id="principles" class="mb-16 scroll-mt-28">
        <h2 class="mb-6 border-b border-hairline pb-2 text-xl font-semibold text-fog">
          {{ t('designSystem.principles') }}
        </h2>
        <div class="grid gap-6 md:grid-cols-2">
          <article class="aurora-card">
            <p class="font-aurora-mono text-[12px] uppercase tracking-widest text-aurora-teal">01</p>
            <h3 class="mt-3 text-lg font-semibold text-fog">{{ t('designSystem.colors') }}</h3>
            <p class="mt-2 text-sm leading-relaxed text-mist">{{ t('designSystem.colorsBody') }}</p>
          </article>
          <article class="aurora-card">
            <p class="font-aurora-mono text-[12px] uppercase tracking-widest text-aurora-blue">02</p>
            <h3 class="mt-3 text-lg font-semibold text-fog">{{ t('designSystem.spacing') }}</h3>
            <p class="mt-2 text-sm leading-relaxed text-mist">{{ t('designSystem.spacingBody') }}</p>
          </article>
        </div>
      </section>

      <section id="colors" class="mb-16 scroll-mt-28">
        <h2 class="mb-6 border-b border-hairline pb-2 text-xl font-semibold text-fog">
          {{ t('designSystem.colors') }}
        </h2>
        <div class="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          <div v-for="color in COLORS" :key="color.name" class="overflow-hidden rounded-xl border border-hairline">
            <div class="h-20" :style="{ background: `var(${color.varName})` }" />
            <div class="border-t border-hairline p-3">
              <p class="text-sm font-medium text-fog">{{ color.name }}</p>
              <p class="mt-1 font-aurora-mono text-[12px] text-haze">{{ color.value }}</p>
            </div>
          </div>
        </div>
      </section>

      <section id="spacing" class="mb-16 scroll-mt-28">
        <h2 class="mb-6 border-b border-hairline pb-2 text-xl font-semibold text-fog">
          {{ t('designSystem.spacing') }}
        </h2>
        <div class="aurora-preview-box">
          <div class="space-y-3">
            <div v-for="value in SPACING" :key="value" class="flex items-center gap-4">
              <span class="w-16 font-aurora-mono text-[12px] text-haze">{{ value }}px</span>
              <span class="h-2 rounded-full bg-aurora-teal/40" :style="{ width: `${value * 3}px` }" />
            </div>
          </div>
          <p class="mt-6 border-t border-hairline pt-4 text-xs text-mist">
            72rem / 64rem content widths · 2 / 3 / 8 / 10 / 12 / 16 / 20 / 24px radii
          </p>
        </div>
      </section>

      <section id="buttons" class="mb-16 scroll-mt-28">
        <h2 class="mb-6 border-b border-hairline pb-2 text-xl font-semibold text-fog">
          {{ t('designSystem.buttons') }}
        </h2>

        <h3 class="mb-4 text-sm font-semibold uppercase tracking-widest text-haze">
          {{ t('designSystem.baseStyles') }}
        </h3>
        <div class="aurora-preview-box flex flex-wrap items-center gap-4">
          <UiButton :loading="buttonLoading" @click="simulateButtonAction">
            {{ buttonLoading ? t('designSystem.loading') : t('designSystem.primary') }}
          </UiButton>
          <UiButton variant="secondary">{{ t('designSystem.secondary') }}</UiButton>
          <UiButton variant="ghost">{{ t('designSystem.ghost') }}</UiButton>
          <UiButton disabled>{{ t('designSystem.disabled') }}</UiButton>
        </div>

        <h3 class="mb-4 mt-8 text-sm font-semibold uppercase tracking-widest text-haze">
          {{ t('designSystem.sizes') }}
        </h3>
        <div class="aurora-preview-box flex flex-wrap items-end gap-4">
          <UiButton size="lg">{{ t('designSystem.primary') }} · Large</UiButton>
          <UiButton size="md">{{ t('designSystem.primary') }} · Medium</UiButton>
          <UiButton size="sm">{{ t('designSystem.primary') }} · Small</UiButton>
        </div>

        <div class="aurora-code-block mt-4">
          &lt;UiButton&gt;Primary&lt;/UiButton&gt;<br>
          &lt;UiButton variant="secondary"&gt;Secondary&lt;/UiButton&gt;<br>
          &lt;UiButton size="lg"&gt;Large&lt;/UiButton&gt;
        </div>
      </section>

      <section id="inputs" class="mb-16 scroll-mt-28">
        <h2 class="mb-6 border-b border-hairline pb-2 text-xl font-semibold text-fog">
          {{ t('designSystem.inputs') }}
        </h2>
        <div class="aurora-preview-box grid gap-4 md:grid-cols-2">
          <label class="grid gap-2 text-sm text-mist">
            <span>{{ t('designSystem.inputDefault') }}</span>
            <input class="aurora-input" placeholder="name@example.com" type="email">
          </label>
          <label class="grid gap-2 text-sm text-mist">
            <span>{{ t('designSystem.inputInvalid') }}</span>
            <input
              aria-describedby="design-input-error"
              aria-invalid="true"
              class="aurora-input"
              placeholder="Invalid state"
              type="text"
            >
            <span id="design-input-error" class="text-xs text-terminal-red">
              {{ t('designSystem.inputError') }}
            </span>
          </label>
          <label class="grid gap-2 text-sm text-mist">
            <span>{{ t('designSystem.inputDisabled') }}</span>
            <input class="aurora-input" disabled placeholder="Disabled state" type="text">
          </label>
          <label class="grid gap-2 text-sm text-mist md:col-span-2">
            <span>{{ t('designSystem.inputTextarea') }}</span>
            <textarea class="aurora-textarea" placeholder="Message" rows="4" />
          </label>
        </div>
      </section>

      <section id="cards" class="mb-16 scroll-mt-28">
        <h2 class="mb-6 border-b border-hairline pb-2 text-xl font-semibold text-fog">
          {{ t('designSystem.cards') }}
        </h2>
        <div class="grid gap-4 md:grid-cols-2">
          <article class="aurora-card aurora-card--hover">
            <p class="font-aurora-mono text-[12px] uppercase tracking-widest text-haze">01</p>
            <h3 class="mt-3 text-lg font-semibold text-fog">Project card</h3>
            <p class="mt-2 text-sm leading-relaxed text-mist">
              Surface, hairline and one accent. Hover only adds a border tint.
            </p>
            <div class="mt-4 flex gap-2">
              <span class="aurora-chip">Nuxt</span>
              <span class="aurora-chip">TypeScript</span>
            </div>
          </article>
          <a href="#cards" class="aurora-card aurora-card--hover block border-aurora-teal/25">
            <p class="font-aurora-mono text-[12px] uppercase tracking-widest text-aurora-teal">02</p>
            <h3 class="mt-3 text-lg font-semibold text-fog">Emphasised card</h3>
            <p class="mt-2 text-sm leading-relaxed text-mist">
              Aurora border is reserved for the current item or direct emphasis.
            </p>
          </a>
        </div>
      </section>

      <section id="modal" class="mb-16 scroll-mt-28">
        <h2 class="mb-6 border-b border-hairline pb-2 text-xl font-semibold text-fog">
          {{ t('designSystem.modal') }}
        </h2>
        <div class="aurora-preview-box text-center">
          <p class="mx-auto max-w-sm text-sm leading-relaxed text-mist">{{ t('designSystem.modalHint') }}</p>
          <UiButton class="mt-6" @click="openModal">{{ t('designSystem.openModal') }}</UiButton>
        </div>
      </section>

      <section id="tooltip" class="mb-16 scroll-mt-28">
        <h2 class="mb-6 border-b border-hairline pb-2 text-xl font-semibold text-fog">
          {{ t('designSystem.tooltip') }}
        </h2>
        <div class="aurora-preview-box flex items-center gap-4">
          <span
            class="relative inline-block"
            @focusout="tooltipOpen = false"
            @mouseenter="tooltipOpen = true"
            @mouseleave="tooltipOpen = false"
          >
            <button
              :aria-describedby="tooltipOpen ? 'design-tooltip' : undefined"
              class="aurora-chip min-h-11"
              type="button"
              @focus="tooltipOpen = true"
              @mouseenter="tooltipOpen = true"
            >
              {{ t('designSystem.tooltipTarget') }}
            </button>
            <span
              v-if="tooltipOpen"
              id="design-tooltip"
              role="tooltip"
              class="absolute left-0 top-full z-10 mt-3 whitespace-nowrap rounded-lg border border-hairline bg-raised px-3 py-2 text-xs text-fog shadow-xl"
            >
              {{ t('designSystem.tooltipText') }}
            </span>
          </span>
        </div>
      </section>

      <section id="toast" class="mb-16 scroll-mt-28">
        <h2 class="mb-6 border-b border-hairline pb-2 text-xl font-semibold text-fog">
          {{ t('designSystem.toast') }}
        </h2>
        <div class="aurora-preview-box">
          <UiButton variant="secondary" @click="showToast">{{ t('designSystem.showToast') }}</UiButton>
          <div class="mt-5 min-h-12" aria-live="polite">
            <div
              v-if="toastVisible"
              class="flex items-center gap-3 rounded-xl border border-aurora-teal/25 bg-aurora-teal/10 px-4 py-3"
              role="status"
            >
              <span aria-hidden="true" class="font-aurora-mono text-aurora-teal">✓</span>
              <p class="text-sm text-fog">{{ t('designSystem.toastMessage') }}</p>
              <button
                :aria-label="t('designSystem.dismissToast')"
                class="ml-auto min-h-9 px-2 text-xs text-mist hover:text-fog"
                type="button"
                @click="toastVisible = false"
              >
                {{ t('designSystem.close') }}
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  </div>

  <Teleport to="body">
    <div
      v-if="modalOpen"
      class="fixed inset-0 z-[300] flex items-center justify-center bg-black/70 p-5 backdrop-blur-sm"
      @click.self="closeModal"
      @keydown="handleModalKeydown"
    >
      <section
        id="design-modal"
        ref="modalPanel"
        aria-labelledby="design-modal-title"
        aria-modal="true"
        class="w-full max-w-md rounded-2xl border border-hairline bg-panel p-6 shadow-2xl"
        role="dialog"
        tabindex="-1"
      >
        <div class="flex items-start justify-between gap-6">
          <div>
            <p class="font-aurora-mono text-xs uppercase tracking-widest text-aurora-teal">
              {{ t('designSystem.preview') }}
            </p>
            <h2 id="design-modal-title" class="mt-3 text-xl font-semibold text-fog">
              {{ t('designSystem.dialogTitle') }}
            </h2>
          </div>
          <button
            :aria-label="t('designSystem.close')"
            class="inline-flex h-11 w-11 items-center justify-center rounded-full border border-hairline text-mist hover:text-fog"
            type="button"
            @click="closeModal"
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
        <p class="mt-4 text-sm leading-relaxed text-mist">{{ t('designSystem.dialogBody') }}</p>
        <div class="mt-7 flex justify-end gap-3">
          <UiButton size="sm" variant="secondary" @click="closeModal">
            {{ t('designSystem.cancel') }}
          </UiButton>
          <UiButton size="sm" @click="closeModal">{{ t('designSystem.confirm') }}</UiButton>
        </div>
      </section>
    </div>
  </Teleport>
</template>
