<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin-auth' })

const { t, locale } = useI18n()
const { stats, status: statsStatus, refresh: refreshStats } = useAdminStats()
const {
  meta,
  items,
  status: contentStatus,
  load: loadContent,
} = useAdminKnowledgeContent()

useSeoMeta({
  title: () => `${t('admin.dashboard.title')} — ESON`,
  robots: 'noindex, nofollow',
})

const localizedItems = computed(() =>
  items.value.filter((item) => item.locale === locale.value),
)

const publishedLocalized = computed(() =>
  localizedItems.value.filter((item) => item.status === 'published' && item.visibility === 'public'),
)

const contentCards = computed(() => {
  const count = (kind: string) => publishedLocalized.value.filter((item) => item.kind === kind).length

  return [
    {
      label: t('admin.dashboard.publishing'),
      value: publishedLocalized.value.length,
      hint: t('admin.dashboard.snapshotVersion', { version: meta.value?.contentVersion.slice(0, 8) ?? '—' }),
      icon: 'logo',
      color: '#4be4c4',
    },
    {
      label: t('admin.writing.listTitle'),
      value: count('writing'),
      hint: t('admin.dashboard.publishedOnly'),
      icon: 'article',
      color: '#5c7cff',
    },
    {
      label: t('admin.work.listTitle'),
      value: count('project'),
      hint: t('admin.dashboard.publishedOnly'),
      icon: 'project',
      color: '#a177ff',
    },
    {
      label: t('admin.lab.listTitle'),
      value: count('lab'),
      hint: t('admin.dashboard.publishedOnly'),
      icon: 'lab',
      color: '#ff6d76',
    },
  ]
})

const chartKinds = computed(() => {
  const definitions = [
    ['writing', '#4be4c4'],
    ['project', '#5578ff'],
    ['lab', '#a177ff'],
    ['service', '#ffcd73'],
    ['technology', '#73c6ff'],
    ['experience', '#ff7c84'],
  ] as const

  return definitions.map(([kind, color]) => ({
    kind,
    label: t(`admin.contentSource.kinds.${kind}`),
    color,
    value: localizedItems.value.filter((item) => item.kind === kind).length,
  }))
})

const chartMax = computed(() => Math.max(1, ...chartKinds.value.map((item) => item.value)))

const recentItems = computed(() =>
  [...publishedLocalized.value]
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
    .slice(0, 4),
)

const loading = computed(() => statsStatus.value === 'pending' || contentStatus.value === 'pending')
const loadFailed = computed(() => statsStatus.value === 'error' || contentStatus.value === 'error')
const today = computed(() =>
  new Intl.DateTimeFormat(locale.value, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'long',
  }).format(new Date()),
)

const quickActions = computed(() => [
  { label: t('admin.writing.newWriting'), to: '/admin/writing/new', icon: 'article' },
  { label: t('admin.work.newWork'), to: '/admin/work/new', icon: 'project' },
  { label: t('admin.lab.newLab'), to: '/admin/lab/new', icon: 'lab' },
  { label: t('admin.media.uploadTitle'), to: '/admin/media', icon: 'upload' },
])

function relativeDate(value: string) {
  const diff = Date.now() - Date.parse(value)
  const day = 86_400_000

  if (!Number.isFinite(diff) || diff < day) return t('admin.dashboard.today')
  if (diff < day * 2) return t('admin.dashboard.yesterday')
  return new Intl.DateTimeFormat(locale.value, { month: '2-digit', day: '2-digit' }).format(new Date(value))
}

async function retry() {
  await Promise.all([refreshStats(), loadContent()])
}

onMounted(loadContent)
</script>

<template>
  <div class="admin-page admin-page--wide">
    <header class="mb-7">
      <p class="font-mono text-[9px] tracking-[.13em] text-[#5d6570]">
        GOOD MORNING · {{ today }}
      </p>
      <h1 class="admin-page-title mt-2">{{ t('admin.dashboard.title') }}</h1>
    </header>

    <div v-if="loading" class="admin-loading">{{ t('admin.dashboard.loading') }}</div>

    <div v-else-if="loadFailed" class="admin-panel flex min-h-36 flex-col items-start justify-center gap-4 p-6">
      <p class="text-sm text-[#ff7c84]">{{ t('admin.dashboard.error') }}</p>
      <AppButton variant="secondary" @click="retry">{{ t('states.retry') }}</AppButton>
    </div>

    <template v-else>
      <section class="grid gap-3 tablet:grid-cols-2 desktop:grid-cols-4" aria-label="Content statistics">
        <article
          v-for="card in contentCards"
          :key="card.label"
          class="admin-panel min-h-[104px] p-4"
        >
          <div class="flex items-start justify-between gap-3">
            <p class="text-[11px] text-[#858d97]">{{ card.label }}</p>
            <span
              class="grid size-7 place-items-center rounded border border-[#252b33] bg-[#0d1116]"
              :style="{ color: card.color }"
            >
              <AdminIcon :name="card.icon" :size="13" />
            </span>
          </div>
          <div class="mt-4 flex items-end gap-2">
            <strong class="font-mono text-[30px] font-medium leading-none text-white">
              {{ card.value }}
            </strong>
            <span class="mb-0.5 font-mono text-[9px] text-[#5d6570]">{{ card.hint }}</span>
          </div>
          <div class="mt-4 h-px bg-[#20252c]">
            <span
              class="block h-px"
              :style="{ width: `${Math.min(100, Math.max(12, card.value * 3))}%`, background: card.color }"
            />
          </div>
        </article>
      </section>

      <div class="mt-4 grid gap-4 desktop:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
        <section class="admin-panel overflow-hidden">
          <div class="flex items-center gap-2 border-b border-[#171b21] px-4 py-2">
            <span class="size-1.5 rounded-full bg-[#e46a72]" />
            <span class="size-1.5 rounded-full bg-[#d8b45c]" />
            <span class="size-1.5 rounded-full bg-[#4dbb93]" />
            <p class="ml-2 font-mono text-[8px] tracking-[.08em] text-[#4f5660]">
              eson@admin — content-analytics — 80×24
            </p>
          </div>
          <div class="p-5">
            <div class="flex items-end justify-between gap-4">
              <div>
                <p class="font-mono text-[9px] tracking-[.1em] text-[#5f6771]">CONTENT DISTRIBUTION</p>
                <h2 class="mt-1 text-sm font-medium text-[#d5d9dd]">{{ t('admin.dashboard.loadedContent') }}</h2>
              </div>
              <p class="font-mono text-[9px] text-[#5d6570]">
                {{ t('admin.dashboard.total', { count: localizedItems.length }) }}
              </p>
            </div>

            <div class="mt-10 flex h-[260px] items-end gap-3 border-b border-l border-[#1c2128] px-3 pb-0 pt-6">
              <div
                v-for="item in chartKinds"
                :key="item.kind"
                class="group flex h-full min-w-0 flex-1 flex-col justify-end"
              >
                <div class="relative flex flex-1 items-end">
                  <div
                    class="w-full rounded-t-sm opacity-55 transition-opacity group-hover:opacity-95"
                    :style="{
                      height: `${Math.max(2, (item.value / chartMax) * 100)}%`,
                      background: `linear-gradient(180deg, ${item.color}, ${item.color}33)`,
                    }"
                    :title="`${item.label}: ${item.value}`"
                  />
                  <span class="absolute -top-5 left-1/2 -translate-x-1/2 font-mono text-[9px] text-[#838b95]">
                    {{ item.value }}
                  </span>
                </div>
                <span class="h-10 truncate pt-2 text-center font-mono text-[8px] text-[#5e6670]">
                  {{ item.label }}
                </span>
              </div>
            </div>
            <p class="mt-4 font-mono text-[9px] text-[#4f5660]">
              [01] {{ t('admin.dashboard.chartNote') }} · {{ meta?.contentVersion.slice(0, 12) }}
            </p>
          </div>
        </section>

        <div class="flex flex-col gap-4">
          <section class="admin-panel p-4">
            <div class="flex items-center justify-between gap-3">
              <h2 class="text-xs font-medium text-[#c5cad0]">{{ t('admin.dashboard.quickActions') }}</h2>
              <span class="font-mono text-[8px] text-[#505761]">SHORTCUTS</span>
            </div>
            <div class="mt-4 flex flex-col gap-2">
              <NuxtLink
                v-for="(action, index) in quickActions"
                :key="action.to"
                :class="index === 0 ? 'border-white bg-white text-[#080a0d]' : 'border-[#252b33] bg-[#080a0d] text-[#b9bec5] hover:border-[#3a424d]'"
                class="flex min-h-10 items-center justify-center gap-2 rounded border text-[11px] transition-colors"
                :to="action.to"
              >
                <AdminIcon :name="action.icon" :size="13" />
                {{ action.label }}
              </NuxtLink>
            </div>
          </section>

          <section class="admin-panel flex-1 p-4">
            <div class="flex items-center justify-between gap-3">
              <h2 class="text-xs font-medium text-[#c5cad0]">{{ t('admin.dashboard.recentUpdates') }}</h2>
              <NuxtLink class="font-mono text-[8px] text-[#4be4c4]" to="/admin/content-source">
                {{ t('admin.dashboard.viewAll') }}
              </NuxtLink>
            </div>
            <ul class="mt-1 list-none">
              <li v-for="item in recentItems" :key="`${item.kind}-${item.id}-${item.locale}`">
                <NuxtLink
                  class="flex gap-3 border-t border-[#171b21] py-3 transition-colors hover:bg-[#0a0d11]"
                  to="/admin/content-source"
                >
                  <span class="mt-1 text-[#4be4c4]"><AdminIcon name="check" :size="11" /></span>
                  <span class="min-w-0 flex-1">
                    <span class="flex items-center gap-2">
                      <span class="rounded bg-[#11181a] px-1.5 py-0.5 font-mono text-[8px] text-[#6e7a7e]">
                        {{ t(`admin.contentSource.kinds.${item.kind}`) }}
                      </span>
                      <span class="truncate text-[10px] font-medium text-[#c8ccd1]">{{ item.label }}</span>
                    </span>
                    <span class="mt-1 block truncate text-[9px] text-[#5f6771]">{{ item.summary || item.file }}</span>
                  </span>
                  <span class="shrink-0 font-mono text-[8px] text-[#4e555f]">{{ relativeDate(item.updatedAt) }}</span>
                </NuxtLink>
              </li>
            </ul>
          </section>
        </div>
      </div>

      <footer class="admin-page-footer">
        <span>© 2026 ESON · V2.4.0 · SYSTEM NORMAL</span>
        <span>{{ t('admin.dashboard.footer') }}</span>
      </footer>
    </template>
  </div>
</template>
