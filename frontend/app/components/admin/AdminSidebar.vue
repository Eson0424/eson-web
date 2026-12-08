<script setup lang="ts">
import {
  ADMIN_NAV_GROUPS,
  ADMIN_NAV_ITEMS,
  isAdminNavItemActive,
} from '~/utils/admin-nav'

const { variant = 'desktop' } = defineProps<{
  variant?: 'desktop' | 'drawer'
}>()

const emit = defineEmits<{ close: [] }>()

const { t } = useI18n()
const route = useRoute()
const auth = useAuthStore()

const isDrawer = computed(() => variant === 'drawer')
const groupedItems = computed(() =>
  ADMIN_NAV_GROUPS.map((group) => ({
    key: group.key,
    items: group.items
      .map((key) => ADMIN_NAV_ITEMS.find((item) => item.key === key))
      .filter((item): item is (typeof ADMIN_NAV_ITEMS)[number] => Boolean(item)),
  })),
)

const userInitial = computed(() => {
  const source = auth.user?.name || auth.user?.email || 'E'
  return source.slice(0, 1).toUpperCase()
})

async function handleLogout() {
  await auth.logout()
  await navigateTo('/admin/login')
}
</script>

<template>
  <aside
    :class="
      cn(
        'admin-sidebar flex flex-col border-r',
        isDrawer ? 'h-dvh w-[min(84vw,280px)]' : 'sticky top-0 h-dvh shrink-0',
      )
    "
  >
    <div class="flex min-h-[54px] items-center gap-3 border-b border-[#15191f] px-5">
      <NuxtLink aria-label="ESON Admin home" class="flex items-center gap-3" to="/admin">
        <span class="admin-brand-mark">E</span>
        <span class="leading-none">
          <span class="block text-[15px] font-semibold tracking-[.08em] text-white">ESON</span>
          <span class="mt-1 block font-mono text-[8px] tracking-[.18em] text-[#5d6570]">ADMIN CONSOLE</span>
        </span>
      </NuxtLink>
      <button
        v-if="isDrawer"
        aria-label="Close menu"
        class="admin-icon-button ml-auto"
        type="button"
        @click="emit('close')"
      >
        <AdminIcon name="close" />
      </button>
    </div>

    <nav :aria-label="t('admin.nav.label')" class="flex-1 overflow-y-auto px-3 py-4">
      <section
        v-for="group in groupedItems"
        :key="group.key"
        class="admin-nav-group"
        :aria-labelledby="`admin-nav-${group.key}`"
      >
        <h2 :id="`admin-nav-${group.key}`" class="admin-nav-label mb-2">
          {{ t(`admin.nav.groups.${group.key}`) }}
        </h2>
        <ul class="flex list-none flex-col gap-1">
          <li v-for="item in group.items" :key="item.key">
            <NuxtLink
              :aria-current="isAdminNavItemActive(route.path, item) ? 'page' : undefined"
              class="admin-nav-link"
              :to="item.to"
              @click="isDrawer && emit('close')"
            >
              <AdminIcon :name="item.icon" :size="15" />
              <span>{{ t(`admin.nav.${item.key}`) }}</span>
              <span v-if="item.key === 'contentSource'" class="admin-nav-count">R</span>
            </NuxtLink>
          </li>
        </ul>
      </section>
    </nav>

    <div class="border-t border-[#15191f] p-3">
      <details class="group relative">
        <summary class="flex cursor-pointer list-none items-center gap-3 rounded border border-transparent p-2 transition-colors hover:border-[#1d2229] hover:bg-[#0b0f13] [&::-webkit-details-marker]:hidden">
          <span class="admin-avatar">{{ userInitial }}</span>
          <span class="min-w-0 flex-1">
            <span class="block truncate text-[12px] font-medium text-[#d9dde1]">
              {{ auth.user?.name || t('admin.user.administrator') }}
            </span>
            <span class="mt-0.5 block truncate font-mono text-[9px] uppercase tracking-[.1em] text-[#59616c]">
              {{ auth.user?.email }}
            </span>
          </span>
          <AdminIcon class="text-[#626a74]" name="chevron-down" :size="13" />
        </summary>
        <div class="absolute bottom-[calc(100%+8px)] left-0 right-0 z-10 rounded-md border border-[#2a3038] bg-[#0a0d11] p-2 shadow-2xl">
          <NuxtLink class="admin-nav-link" to="/admin/settings" @click="isDrawer && emit('close')">
            <AdminIcon name="user" :size="14" />
            {{ t('admin.user.profile') }}
          </NuxtLink>
          <button class="admin-nav-link w-full text-left" type="button" @click="handleLogout">
            <AdminIcon name="logout" :size="14" />
            {{ t('admin.nav.logout') }}
          </button>
        </div>
      </details>
    </div>
  </aside>
</template>
