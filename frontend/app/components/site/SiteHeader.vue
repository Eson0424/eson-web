<script setup lang="ts">
type NavKey = 'work' | 'designSystem' | 'about' | 'lab'

const NAV_ITEMS: Array<{ key: NavKey; to: string }> = [
  { key: 'work', to: '/work' },
  { key: 'designSystem', to: '/design-system' },
  { key: 'about', to: '/about' },
  { key: 'lab', to: '/lab' },
]

const FOCUSABLE_SELECTOR = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'

const { t } = useI18n()
const route = useRoute()
const generated = useGeneratedContent()
const brand = computed(() => generated.value.home.hero.brand)
const isMenuOpen = ref(false)
const menuPanel = useTemplateRef<HTMLElement>('menuPanel')
const toggleButton = useTemplateRef<HTMLButtonElement>('toggleButton')

const navItems = computed(() => NAV_ITEMS.map((item) => ({ ...item, label: t(`nav.${item.key}`) })))

function isActiveRoute(to: string) {
  return route.path === to || route.path.startsWith(`${to}/`)
}

async function toggleMenu() {
  isMenuOpen.value = !isMenuOpen.value
  if (!isMenuOpen.value) return

  await nextTick()
  menuPanel.value?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)?.focus()
}

function closeMenu() {
  isMenuOpen.value = false
}

function handlePanelKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    closeMenu()
    return
  }

  if (event.key !== 'Tab' || !menuPanel.value) return

  const focusable = Array.from(menuPanel.value.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
  const first = focusable.at(0)
  const last = focusable.at(-1)

  if (!first || !last) return

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}

watch(isMenuOpen, (open) => {
  if (!import.meta.client) return

  document.documentElement.style.overflow = open ? 'hidden' : ''
  if (!open) toggleButton.value?.focus()
})

watch(() => route.fullPath, closeMenu)

onScopeDispose(() => {
  if (import.meta.client) document.documentElement.style.overflow = ''
})
</script>

<template>
  <header class="aurora-header">
    <div class="aurora-header__inner">
      <NuxtLink :aria-label="t('nav.home')" class="aurora-brand" to="/">
        <span aria-hidden="true" class="aurora-brand__mark" />
        <span class="aurora-brand__word">{{ brand }}</span>
      </NuxtLink>

      <nav :aria-label="t('nav.primaryLabel')" class="aurora-nav">
        <NuxtLink
          v-for="item in navItems"
          :key="item.to"
          :aria-current="isActiveRoute(item.to) ? 'page' : undefined"
          :to="item.to"
          class="aurora-nav__link"
        >
          {{ item.label }}
        </NuxtLink>
      </nav>

      <div class="aurora-header__actions">
        <AuroraLocaleSwitcher />
        <span class="hidden md:inline-flex">
          <UiButton size="sm" to="/contact">
            {{ t('footer.ctaAction') }}
          </UiButton>
        </span>
        <button
          ref="toggleButton"
          :aria-expanded="isMenuOpen ? 'true' : 'false'"
          :aria-label="isMenuOpen ? t('nav.close') : t('nav.menu')"
          aria-controls="aurora-mobile-menu"
          class="aurora-menu-toggle"
          type="button"
          @click="toggleMenu"
        >
          <span aria-hidden="true" class="aurora-menu-toggle__bars">
            <span />
            <span />
            <span />
          </span>
        </button>
      </div>
    </div>
  </header>

  <Teleport to="body">
    <div
      v-if="isMenuOpen"
      id="aurora-mobile-menu"
      ref="menuPanel"
      :aria-label="t('nav.mobileLabel')"
      aria-modal="true"
      class="aurora-mobile-menu"
      role="dialog"
      tabindex="-1"
      @keydown="handlePanelKeydown"
    >
      <div class="aurora-mobile-menu__top">
        <NuxtLink :aria-label="t('nav.home')" class="aurora-brand" to="/" @click="closeMenu">
          <span aria-hidden="true" class="aurora-brand__mark" />
          <span class="aurora-brand__word">{{ brand }}</span>
        </NuxtLink>
        <button
          :aria-label="t('nav.close')"
          class="aurora-menu-toggle"
          type="button"
          @click="closeMenu"
        >
          <svg aria-hidden="true" fill="none" height="24" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24" width="24">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      <nav :aria-label="t('nav.mobileLabel')" class="aurora-mobile-menu__links">
        <NuxtLink
          v-for="item in navItems"
          :key="item.to"
          :aria-current="isActiveRoute(item.to) ? 'page' : undefined"
          :to="item.to"
          class="aurora-mobile-menu__link"
          @click="closeMenu"
        >
          {{ item.label }}
          <span aria-hidden="true" class="text-haze">↗</span>
        </NuxtLink>
      </nav>

      <div class="aurora-mobile-menu__bottom">
        <AuroraLocaleSwitcher />
        <UiButton block class="mt-5" size="lg" to="/contact" @click="closeMenu">
          {{ t('footer.ctaAction') }}
        </UiButton>
      </div>
    </div>
  </Teleport>
</template>
