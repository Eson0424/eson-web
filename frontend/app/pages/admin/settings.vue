<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin-auth' })

const { t } = useI18n()
const auth = useAuthStore()
const { fields, status, load } = useAdminSettings()

const activeSection = ref<'profile' | 'site' | 'security'>('profile')
const copied = ref<string | null>(null)

useSeoMeta({ title: () => `${t('admin.nav.settings')} — ESON`, robots: 'noindex, nofollow' })

const sections = computed(() => [
  {
    key: 'profile' as const,
    label: t('admin.settings.profileTab'),
    meta: t('admin.settings.profileMeta'),
    icon: 'user',
  },
  {
    key: 'site' as const,
    label: t('admin.settings.siteTab'),
    meta: t('admin.settings.siteMeta'),
    icon: 'settings',
  },
  {
    key: 'security' as const,
    label: t('admin.settings.securityTab'),
    meta: t('admin.settings.securityMeta'),
    icon: 'logo',
  },
])

const userInitial = computed(() => (auth.user?.name || auth.user?.email || 'E').slice(0, 1).toUpperCase())

function displayValue(value: unknown) {
  if (value === null || value === undefined || value === '') return '—'
  if (typeof value === 'boolean') return value ? t('admin.settings.yes') : t('admin.settings.no')
  if (Array.isArray(value)) return value.join(', ')
  return String(value)
}

async function copyValue(key: string, value: unknown) {
  if (value === null || value === undefined || value === '') return

  try {
    await navigator.clipboard.writeText(displayValue(value))
    copied.value = key
    window.setTimeout(() => {
      if (copied.value === key) copied.value = null
    }, 1800)
  } catch {
    copied.value = null
  }
}

onMounted(load)
</script>

<template>
  <div class="admin-page">
    <AdminPageHeader
      :description="t('admin.settings.lede')"
      kicker="SYSTEM · SETTINGS"
      :title="t('admin.settings.title')"
    >
      <template #actions>
        <AppButton size="sm" variant="secondary" :loading="status === 'pending'" @click="load">
          {{ t('admin.settings.refresh') }}
        </AppButton>
      </template>
    </AdminPageHeader>

    <div class="grid items-start gap-8 desktop:grid-cols-[190px_minmax(0,760px)] desktop:justify-center">
      <nav class="flex flex-col gap-6" :aria-label="t('admin.settings.navigation')">
        <div v-for="group in [
          { key: 'account', label: t('admin.settings.accountGroup'), items: sections.slice(0, 1) },
          { key: 'system', label: t('admin.settings.systemGroup'), items: sections.slice(1) },
        ]" :key="group.key" class="flex flex-col gap-1.5">
          <p class="admin-nav-label">{{ group.label }}</p>
          <button
            v-for="section in group.items"
            :key="section.key"
            :aria-current="activeSection === section.key ? 'page' : undefined"
            class="flex min-h-11 items-center gap-3 rounded border px-3 text-left text-[11px] transition-colors"
            :class="
              activeSection === section.key
                ? 'border-[#1f4b45] bg-[#0e211f] text-[#4be4c4]'
                : 'border-transparent text-[#8b929b] hover:bg-[#0a0d11] hover:text-white'
            "
            type="button"
            @click="activeSection = section.key"
          >
            <AdminIcon :name="section.icon" :size="14" />
            <span>{{ section.label }}</span>
          </button>
        </div>
      </nav>

      <section class="admin-panel overflow-hidden">
        <header class="border-b border-[#171b21] px-7 py-6">
          <p class="admin-kicker">SECTION 0{{ activeSection === 'profile' ? 1 : activeSection === 'site' ? 2 : 3 }}</p>
          <h2 class="mt-2 text-xl font-semibold text-white">
            {{ sections.find((section) => section.key === activeSection)?.label }}
          </h2>
          <p class="mt-2 text-xs text-[#757d87]">
            {{ sections.find((section) => section.key === activeSection)?.meta }}
          </p>
        </header>

        <div
          class="flex items-start gap-3 border-b border-[#1c2426] bg-[#0d1817] px-7 py-3 text-[11px] leading-5 text-[#81a49e]"
          role="note"
        >
          <AdminIcon class="mt-0.5 shrink-0" name="logo" :size="14" />
          <p>{{ t('admin.settings.readOnlyNotice') }}</p>
        </div>

        <div v-if="activeSection === 'profile'" class="p-7">
          <div class="flex flex-wrap items-center gap-4 border-b border-[#1a1f26] pb-6">
            <span class="grid size-14 place-items-center rounded-full border border-[#24504e] bg-[#163a3b] text-xl font-medium text-[#4be4c4]">
              {{ userInitial }}
            </span>
            <div>
              <p class="text-sm font-medium text-[#d7dbdf]">
                {{ auth.user?.name || t('admin.user.administrator') }}
              </p>
              <p class="mt-1 font-mono text-[9px] text-[#626a75]">
                {{ auth.user?.email }} · {{ auth.user?.role }}
              </p>
            </div>
            <span class="ml-auto rounded-full border border-[#25433e] bg-[#0e211f] px-3 py-1 text-[9px] text-[#6fc5b5]">
              {{ t('admin.settings.verified') }}
            </span>
          </div>

          <div class="mt-6 grid gap-5 tablet:grid-cols-2">
            <label class="flex flex-col gap-2">
              <span class="font-mono text-[9px] uppercase tracking-[.1em] text-[#747c87]">{{ t('admin.settings.name') }}</span>
              <input :value="auth.user?.name || t('admin.user.administrator')" class="admin-input" readonly type="text">
            </label>
            <label class="flex flex-col gap-2">
              <span class="font-mono text-[9px] uppercase tracking-[.1em] text-[#747c87]">{{ t('admin.settings.email') }}</span>
              <input :value="auth.user?.email" class="admin-input" readonly type="email">
            </label>
            <label class="flex flex-col gap-2 tablet:col-span-2">
              <span class="font-mono text-[9px] uppercase tracking-[.1em] text-[#747c87]">{{ t('admin.settings.role') }}</span>
              <div class="flex items-center gap-3">
                <input :value="auth.user?.role" class="admin-input" readonly type="text">
                <span class="whitespace-nowrap rounded-full border border-[#25433e] bg-[#0e211f] px-3 py-1 text-[9px] text-[#6fc5b5]">
                  ADMIN
                </span>
              </div>
            </label>
          </div>

          <div class="mt-8 border-t border-[#1a1f26] pt-5">
            <p class="font-mono text-[9px] uppercase tracking-[.1em] text-[#6d7580]">{{ t('admin.settings.security') }}</p>
            <form class="mt-4 flex flex-wrap items-center gap-3" @submit.prevent>
              <input
                autocomplete="new-password"
                class="admin-input max-w-[260px]"
                disabled
                placeholder="••••••••••••"
                type="password"
              >
              <AppButton disabled size="sm" variant="secondary">{{ t('admin.settings.changePassword') }}</AppButton>
            </form>
            <p class="mt-2 text-[10px] text-[#5d6570]">{{ t('admin.settings.passwordUnavailable') }}</p>
          </div>
        </div>

        <div v-else-if="activeSection === 'site'" class="p-7">
          <div v-if="status === 'pending'" class="admin-loading">{{ t('admin.settings.loading') }}</div>
          <div v-else-if="status === 'error'" class="rounded border border-[#5b252b] bg-[#1a0d10] p-4">
            <p class="text-xs text-[#ff7c84]">{{ t('admin.settings.loadError') }}</p>
            <AppButton class="mt-3" size="sm" variant="secondary" @click="load">{{ t('states.retry') }}</AppButton>
          </div>
          <div v-else class="grid gap-5 tablet:grid-cols-2">
            <label
              v-for="field in fields"
              :key="field.key"
              class="flex flex-col gap-2"
              :class="field.key === 'site.description' ? 'tablet:col-span-2' : ''"
            >
              <span class="flex items-center justify-between gap-3 font-mono text-[9px] uppercase tracking-[.1em] text-[#747c87]">
                <span>{{ t(field.labelKey) }}</span>
                <button
                  v-if="field.value !== null && field.value !== undefined && field.value !== ''"
                  class="normal-case tracking-normal text-[#4be4c4] hover:text-white"
                  type="button"
                  @click="copyValue(field.key, field.value)"
                >
                  {{ copied === field.key ? t('admin.settings.copied') : t('admin.settings.copy') }}
                </button>
              </span>
              <textarea
                v-if="field.key === 'site.description'"
                class="admin-textarea min-h-20 resize-y"
                :value="displayValue(field.value)"
                readonly
              />
              <input v-else class="admin-input" :value="displayValue(field.value)" readonly type="text">
            </label>
          </div>
        </div>

        <div v-else class="p-7">
          <div class="grid gap-3">
            <div
              v-for="row in [
                { label: t('admin.settings.authScheme'), value: 'JWT + HttpOnly Refresh Cookie' },
                { label: t('admin.settings.rolePolicy'), value: 'ADMIN' },
                { label: t('admin.settings.contentSource'), value: 'ESON-Knowledge-Base / read-only snapshot' },
                { label: t('admin.settings.mediaDriver'), value: 'Local filesystem abstraction' },
              ]"
              :key="row.label"
              class="admin-editor-section flex flex-wrap items-center justify-between gap-4"
            >
              <span class="text-[11px] text-[#858d97]">{{ row.label }}</span>
              <span class="font-mono text-[10px] text-[#c0c5cb]">{{ row.value }}</span>
            </div>
          </div>
          <p class="mt-5 text-[11px] leading-5 text-[#68707a]">{{ t('admin.settings.securityNote') }}</p>
        </div>

        <footer class="flex flex-wrap items-center justify-between gap-3 border-t border-[#171b21] px-7 py-4">
          <p class="font-mono text-[8px] uppercase tracking-[.08em] text-[#4f5660]">
            {{ t('admin.settings.autosave') }} · READ ONLY
          </p>
          <div class="flex items-center gap-2">
            <AppButton disabled size="sm" variant="secondary">{{ t('admin.settings.cancel') }}</AppButton>
            <AppButton disabled size="sm" variant="primary">{{ t('admin.settings.save') }}</AppButton>
          </div>
        </footer>
      </section>
    </div>
  </div>
</template>
