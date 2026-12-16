<script setup lang="ts">
const { t } = useI18n()

const isNavOpen = ref(false)
const drawer = useTemplateRef<HTMLElement>('drawer')
const navRoot = useTemplateRef<HTMLElement>('navRoot')
const {
  handleKeydown: trapNavFocus,
  rememberTrigger: rememberNavTrigger,
  restoreTrigger: restoreNavTrigger,
} = useDialogFocusTrap(() => navRoot.value)

const FOCUSABLE_SELECTOR = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'

async function openNav() {
  rememberNavTrigger()
  isNavOpen.value = true
  await nextTick()
  drawer.value?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)?.focus()
}

function closeNav() {
  isNavOpen.value = false
  restoreNavTrigger()
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    closeNav()
    return
  }

  if (event.key === 'Tab') {
    trapNavFocus(event)
  }
}

watch(isNavOpen, (open) => {
  if (import.meta.client) {
    document.documentElement.style.overflow = open ? 'hidden' : ''
  }
})

onScopeDispose(() => {
  if (import.meta.client) {
    document.documentElement.style.overflow = ''
  }
})
</script>

<template>
  <div class="admin-shell flex min-h-dvh bg-[#050608] text-[#f1f3f4]">
    <a class="skip-link type-small" href="#admin-main">{{ t('a11y.skipToContent') }}</a>

    <AdminSidebar class="hidden desktop:flex" />

    <div class="flex min-w-0 flex-1 flex-col">
      <AdminHeader @open-nav="openNav" />

      <main id="admin-main" class="admin-content flex-1" tabindex="-1">
        <slot />
      </main>
    </div>

    <Transition name="menu">
      <div
        v-if="isNavOpen"
        ref="navRoot"
        :aria-label="t('admin.nav.label')"
        aria-modal="true"
        class="fixed inset-0 z-[var(--z-overlay)] flex bg-black/70 backdrop-blur-sm desktop:hidden"
        role="dialog"
        tabindex="-1"
        @keydown="handleKeydown"
      >
        <div ref="drawer" class="h-full">
          <AdminSidebar variant="drawer" @close="closeNav" />
        </div>
      </div>
    </Transition>
  </div>
</template>
