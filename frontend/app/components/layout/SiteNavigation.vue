<script setup lang="ts">
type NavItem = { key: 'work' | 'about' | 'lab' | 'contact'; to: string }

const NAV_ITEMS: NavItem[] = [
  { key: 'work', to: '/work' },
  { key: 'about', to: '/about' },
  { key: 'lab', to: '/lab' },
  { key: 'contact', to: '/contact' },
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
  <header id="top" class="site-header">
    <div class="site-nav-wrap site-header__inner">
      <NuxtLink :aria-label="t('nav.home')" class="site-brand" to="/">
        <span aria-hidden="true" class="site-brand__mark" />
        <span class="site-brand__word">{{ brand }}</span>
      </NuxtLink>

      <nav :aria-label="t('nav.primaryLabel')" class="site-nav">
        <NuxtLink
          v-for="item in navItems"
          :key="item.key"
          :aria-current="isActiveRoute(item.to) ? 'page' : undefined"
          :to="item.to"
        >
          {{ item.label }}
        </NuxtLink>
      </nav>

      <LanguageSwitcher class="site-header__locale" />

      <button
        ref="toggleButton"
        :aria-expanded="isMenuOpen"
        :aria-label="isMenuOpen ? t('nav.close') : t('nav.menu')"
        aria-controls="site-mobile-menu"
        class="site-menu-toggle"
        type="button"
        @click="toggleMenu"
      >
        <span aria-hidden="true" class="site-menu-toggle__bars"><span /><span /></span>
      </button>
    </div>

    <Transition name="menu">
      <div
        v-if="isMenuOpen"
        id="site-mobile-menu"
        ref="menuPanel"
        :aria-label="t('nav.mobileLabel')"
        aria-modal="true"
        class="site-mobile-menu"
        role="dialog"
        tabindex="-1"
        @keydown="handlePanelKeydown"
      >
        <div class="site-nav-wrap site-mobile-menu__top">
          <NuxtLink :aria-label="t('nav.home')" class="site-brand" to="/" @click="closeMenu">
            <span aria-hidden="true" class="site-brand__mark" />
            <span class="site-brand__word">{{ brand }}</span>
          </NuxtLink>
          <button class="site-button site-button--secondary" type="button" @click="closeMenu">
            {{ t('nav.close') }} <span aria-hidden="true">×</span>
          </button>
        </div>

        <nav :aria-label="t('nav.mobileLabel')" class="site-nav-wrap site-mobile-menu__links">
          <NuxtLink
            v-for="(item, index) in navItems"
            :key="item.key"
            :aria-current="isActiveRoute(item.to) ? 'page' : undefined"
            class="site-mobile-menu__link"
            :to="item.to"
            @click="closeMenu"
          >
            <span>{{ String(index + 1).padStart(2, '0') }}</span>
            <strong>{{ item.label }}</strong>
            <span aria-hidden="true">↗</span>
          </NuxtLink>
        </nav>

        <div class="site-nav-wrap site-mobile-menu__bottom">
          <p class="site-kicker">{{ t('portfolio.footer.note') }}</p>
          <LanguageSwitcher />
        </div>
      </div>
    </Transition>
  </header>
</template>
