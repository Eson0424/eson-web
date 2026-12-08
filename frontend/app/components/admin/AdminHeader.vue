<script setup lang="ts">
import {
  ADMIN_NAV_ITEMS,
  adminBreadcrumbs,
  type AdminNavItem,
} from '~/utils/admin-nav'

const emit = defineEmits<{ openNav: [] }>()

const { t } = useI18n()
const route = useRoute()
const auth = useAuthStore()

const searchOpen = ref(false)
const searchQuery = ref('')
const searchInput = useTemplateRef<HTMLInputElement>('searchInput')
const searchDialog = useTemplateRef<HTMLElement>('searchDialog')
const {
  handleKeydown: trapSearchFocus,
  rememberTrigger: rememberSearchTrigger,
  restoreTrigger: restoreSearchTrigger,
} = useDialogFocusTrap(() => searchDialog.value)

const crumbs = computed(() => adminBreadcrumbs(route.path))
const results = computed(() => {
  const needle = searchQuery.value.trim().toLowerCase()

  if (!needle) {
    return ADMIN_NAV_ITEMS
  }

  return ADMIN_NAV_ITEMS.filter((item) =>
    [t(`admin.nav.${item.key}`), item.to, item.key]
      .join(' ')
      .toLowerCase()
      .includes(needle),
  )
})

const initial = computed(() => (auth.user?.name || auth.user?.email || 'E').slice(0, 1).toUpperCase())

async function openSearch() {
  rememberSearchTrigger()
  searchOpen.value = true
  await nextTick()
  searchInput.value?.focus()
}

function closeSearch() {
  searchOpen.value = false
  searchQuery.value = ''
  restoreSearchTrigger()
}

async function openResult(item: AdminNavItem) {
  closeSearch()
  await navigateTo(item.to)
}

function handleSearchKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    closeSearch()
    return
  }

  if (event.key === 'Tab') {
    trapSearchFocus(event)
    return
  }

  if (event.key === 'Enter' && results.value[0]) {
    void openResult(results.value[0])
  }
}

async function logout() {
  await auth.logout()
  await navigateTo('/admin/login')
}

watch(
  () => route.fullPath,
  closeSearch,
)

function handleGlobalKeydown(event: KeyboardEvent) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    void openSearch()
  }
}

onMounted(() => document.addEventListener('keydown', handleGlobalKeydown))
onBeforeUnmount(() => document.removeEventListener('keydown', handleGlobalKeydown))
</script>

<template>
  <header class="admin-topbar sticky top-0 z-[var(--z-header)] flex items-center gap-4 px-5">
    <button
      aria-label="Open menu"
      class="admin-icon-button admin-header-mobile"
      type="button"
      @click="emit('openNav')"
    >
      <AdminIcon name="menu" />
    </button>

    <nav class="flex min-w-0 items-center gap-2 font-mono text-[10px] tracking-[.06em] text-[#626a74]" aria-label="Breadcrumb">
      <template v-for="(crumb, index) in crumbs" :key="`${crumb.labelKey}-${index}`">
        <span v-if="index > 0" aria-hidden="true" class="text-[#353b43]">/</span>
        <NuxtLink
          v-if="crumb.to && index < crumbs.length - 1"
          class="truncate hover:text-white"
          :to="crumb.to"
        >
          {{ t(crumb.labelKey) }}
        </NuxtLink>
        <span v-else class="truncate text-[#a3a9b1]">{{ t(crumb.labelKey) }}</span>
      </template>
    </nav>

    <div class="ml-auto flex items-center gap-2">
      <button
        aria-label="Search admin sections"
        class="hidden h-8 w-[240px] items-center gap-2 rounded border border-[#272d35] bg-[#080a0e] px-3 text-left text-[11px] text-[#5f6771] transition-colors hover:border-[#3a424d] wide:flex"
        type="button"
        @click="openSearch"
      >
        <AdminIcon name="search" :size="13" />
        <span class="truncate">{{ t('admin.header.search') }}</span>
        <kbd class="ml-auto rounded border border-[#252b33] px-1.5 py-0.5 font-mono text-[9px] text-[#535b65]">⌘K</kbd>
      </button>
      <button aria-label="Search" class="admin-icon-button admin-mobile-search" type="button" @click="openSearch">
        <AdminIcon name="search" :size="14" />
      </button>
      <NuxtLink
        :aria-label="t('admin.nav.messages')"
        class="admin-icon-button"
        to="/admin/messages"
      >
        <AdminIcon name="bell" :size="14" />
      </NuxtLink>
      <LanguageSwitcher class="mx-1 hidden tablet:flex" />
      <details class="group relative">
        <summary class="admin-avatar cursor-pointer list-none [&::-webkit-details-marker]:hidden">{{ initial }}</summary>
        <div class="absolute right-0 top-[calc(100%+10px)] z-20 w-52 rounded-md border border-[#2a3038] bg-[#0a0d11] p-2 shadow-2xl">
          <div class="border-b border-[#1c2027] px-2 pb-3 pt-1">
            <p class="truncate text-xs text-white">{{ auth.user?.name || t('admin.user.administrator') }}</p>
            <p class="mt-1 truncate font-mono text-[9px] text-[#6c7480]">{{ auth.user?.email }}</p>
          </div>
          <NuxtLink class="admin-nav-link mt-1" to="/admin/settings">
            <AdminIcon name="settings" :size="14" />
            {{ t('admin.nav.settings') }}
          </NuxtLink>
          <button class="admin-nav-link w-full text-left" type="button" @click="logout">
            <AdminIcon name="logout" :size="14" />
            {{ t('admin.nav.logout') }}
          </button>
        </div>
      </details>
    </div>
  </header>

  <Teleport to="body">
    <Transition name="menu">
      <div
        v-if="searchOpen"
        ref="searchDialog"
        class="admin-shell fixed inset-0 z-[var(--z-modal)] flex items-start justify-center bg-black/70 p-4 pt-[12vh] backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        @click.self="closeSearch"
      >
        <div class="w-full max-w-[560px] overflow-hidden rounded-lg border border-[#303842] bg-[#090b0f] shadow-2xl">
          <label class="flex items-center gap-3 border-b border-[#242a31] px-4">
            <AdminIcon class="text-[#69717b]" name="search" />
            <span class="sr-only">{{ t('admin.header.search') }}</span>
            <input
              ref="searchInput"
              v-model="searchQuery"
              class="h-14 min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-[#545c67]"
              :placeholder="t('admin.header.searchPlaceholder')"
              type="search"
              @keydown="handleSearchKeydown"
            >
            <kbd class="rounded border border-[#2a3038] px-2 py-1 font-mono text-[9px] text-[#666e78]">ESC</kbd>
          </label>
          <ul class="max-h-[360px] list-none overflow-y-auto p-2">
            <li v-for="item in results" :key="item.key">
              <button
                class="flex w-full items-center gap-3 rounded px-3 py-3 text-left text-xs text-[#a8aeb6] hover:bg-[#11151a] hover:text-white"
                type="button"
                @click="openResult(item)"
              >
                <span class="admin-icon-button size-8">
                  <AdminIcon :name="item.icon" :size="14" />
                </span>
                <span>{{ t(`admin.nav.${item.key}`) }}</span>
                <span class="ml-auto font-mono text-[9px] text-[#545c66]">{{ item.to }}</span>
              </button>
            </li>
            <li v-if="results.length === 0" class="p-8 text-center text-xs text-[#6d7580]">
              {{ t('admin.header.noResults') }}
            </li>
          </ul>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
