<script setup lang="ts">
import type {
  KnowledgeAdminDetail,
  KnowledgeAdminItem,
  KnowledgeKind,
  KnowledgeStatus,
  KnowledgeVisibility,
} from '~/services/knowledge-content.service'

const props = defineProps<{
  kind?: KnowledgeKind
}>()

const { t } = useI18n()
const {
  meta,
  publicMeta,
  items,
  status,
  error,
  versionsMatch,
  load,
  getDetail,
} = useAdminKnowledgeContent()

const search = ref('')
const fixedKind = computed(() => props.kind)
const kind = ref<KnowledgeKind | ''>(props.kind ?? '')
// query 参数（/admin/content-source?kind=xxx）在同一组件内变化时必须同步筛选，
// 否则固定 kind 的下拉框与实际过滤条件会停留在初始化时的值。
watch(
  () => props.kind,
  (value) => {
    kind.value = value ?? ''
  },
  { immediate: true },
)
const locale = ref<'zh-CN' | 'en-US' | ''>('')
const contentStatus = ref<KnowledgeStatus | ''>('')
const visibility = ref<KnowledgeVisibility | ''>('')
const selected = ref<KnowledgeAdminDetail | null>(null)
const detailLoading = ref(false)
const detailError = ref(false)

const KINDS: KnowledgeKind[] = [
  'brand',
  'profile',
  'project',
  'service',
  'technology',
  'lab',
  'writing',
  'experience',
  'page',
]
const STATUSES: KnowledgeStatus[] = ['draft', 'published', 'archived']
const VISIBILITIES: KnowledgeVisibility[] = ['public', 'internal', 'restricted']

const visibleItems = computed(() => {
  const needle = search.value.trim().toLowerCase()
  return items.value.filter((item) => {
    if (kind.value && item.kind !== kind.value) return false
    if (locale.value && item.locale !== locale.value) return false
    if (contentStatus.value && item.status !== contentStatus.value) return false
    if (visibility.value && item.visibility !== visibility.value) return false
    if (!needle) return true
    return [item.id, item.slug, item.label, item.summary, item.file]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(needle))
  })
})

async function openDetail(item: KnowledgeAdminItem) {
  detailLoading.value = true
  detailError.value = false
  selected.value = null
  try {
    selected.value = await getDetail(item.kind, item.id, item.locale)
  } catch {
    detailError.value = true
  } finally {
    detailLoading.value = false
  }
}

function resetFilters() {
  search.value = ''
  kind.value = fixedKind.value ?? ''
  locale.value = ''
  contentStatus.value = ''
  visibility.value = ''
}

function publicPath(item: KnowledgeAdminItem) {
  if (item.status !== 'published' || item.visibility !== 'public' || !item.slug) return null
  if (item.kind === 'writing') return `/writing/${item.slug}`
  if (item.kind === 'project') return `/work/${item.slug}`
  if (item.kind === 'lab') return `/lab/${item.slug}`
  return null
}

const detailJson = computed(() => (selected.value ? JSON.stringify(selected.value, null, 2) : ''))

onMounted(load)
</script>

<template>
  <div class="flex flex-col gap-8">
    <div class="flex flex-col gap-3">
      <p class="type-meta text-accent">READ-ONLY / KNOWLEDGE BASE</p>
      <h1 class="type-h1">{{ t('admin.contentSource.title') }}</h1>
      <p class="type-small max-w-[48rem] text-ink-secondary">{{ t('admin.contentSource.lede') }}</p>
      <p class="border-l-2 border-accent bg-surface px-4 py-3 type-small text-ink-secondary">
        {{ t('admin.contentSource.readOnly') }}
      </p>
    </div>

    <LoadingState v-if="status === 'pending'" :message="t('admin.contentSource.loading')" />
    <ErrorState
      v-else-if="status === 'error'"
      :hint="t('states.errorHint')"
      :message="t('admin.contentSource.loadError')"
      :retry-label="t('states.retry')"
      @retry="load"
    />

    <template v-else>
      <section class="grid gap-4 tablet:grid-cols-2 desktop:grid-cols-5" aria-label="Content version">
        <div class="rounded-md border border-line bg-surface p-4">
          <p class="type-meta text-ink-muted">{{ t('admin.contentSource.version') }}</p>
          <p class="mt-2 break-all font-mono text-sm text-ink">{{ meta?.contentVersion }}</p>
        </div>
        <div class="rounded-md border border-line bg-surface p-4">
          <p class="type-meta text-ink-muted">{{ t('admin.contentSource.generatedAt') }}</p>
          <p class="mt-2 break-all font-mono text-sm text-ink">{{ meta?.generatedAt }}</p>
        </div>
        <div class="rounded-md border border-line bg-surface p-4">
          <p class="type-meta text-ink-muted">{{ t('admin.contentSource.sourceCommit') }}</p>
          <p class="mt-2 break-all font-mono text-sm text-ink">
            {{ meta?.sourceCommit }}{{ meta?.sourceDirty ? ' + working tree' : '' }}
          </p>
        </div>
        <div class="rounded-md border border-line bg-surface p-4">
          <p class="type-meta text-ink-muted">{{ t('admin.contentSource.websiteVersion') }}</p>
          <p class="mt-2 break-all font-mono text-sm" :class="versionsMatch ? 'text-ink' : 'text-status-busy'">
            {{ publicMeta?.contentVersion }}
          </p>
        </div>
        <div class="rounded-md border border-line bg-surface p-4">
          <p class="type-meta text-ink-muted">{{ t('admin.contentSource.syncState') }}</p>
          <p class="mt-2 type-small" :class="versionsMatch ? 'text-ink' : 'text-status-busy'">
            {{ versionsMatch ? t('admin.contentSource.versionsMatch') : t('admin.contentSource.versionMismatch') }}
          </p>
        </div>
      </section>

      <form class="grid gap-4 rounded-md border border-line bg-background-secondary p-5 tablet:grid-cols-2 desktop:grid-cols-6" @submit.prevent>
        <label class="flex flex-col gap-2">
          <span class="type-meta text-ink-secondary">{{ t('admin.contentSource.search') }}</span>
          <input v-model="search" class="min-h-11 rounded-sm border border-line bg-surface px-3 text-ink" type="search">
        </label>
        <label class="flex flex-col gap-2">
          <span class="type-meta text-ink-secondary">{{ t('admin.contentSource.kind') }}</span>
          <select v-model="kind" class="min-h-11 rounded-sm border border-line bg-surface px-3 text-ink" :disabled="Boolean(fixedKind)">
            <option value="">{{ t('admin.contentSource.all') }}</option>
            <option v-for="entry in KINDS" :key="entry" :value="entry">{{ t(`admin.contentSource.kinds.${entry}`) }}</option>
          </select>
        </label>
        <label class="flex flex-col gap-2">
          <span class="type-meta text-ink-secondary">{{ t('admin.contentSource.locale') }}</span>
          <select v-model="locale" class="min-h-11 rounded-sm border border-line bg-surface px-3 text-ink">
            <option value="">{{ t('admin.contentSource.all') }}</option>
            <option value="zh-CN">zh-CN</option>
            <option value="en-US">en-US</option>
          </select>
        </label>
        <label class="flex flex-col gap-2">
          <span class="type-meta text-ink-secondary">{{ t('admin.contentSource.status') }}</span>
          <select v-model="contentStatus" class="min-h-11 rounded-sm border border-line bg-surface px-3 text-ink">
            <option value="">{{ t('admin.contentSource.all') }}</option>
            <option v-for="entry in STATUSES" :key="entry" :value="entry">{{ t(`admin.contentSource.statuses.${entry}`) }}</option>
          </select>
        </label>
        <label class="flex flex-col gap-2">
          <span class="type-meta text-ink-secondary">{{ t('admin.contentSource.visibility') }}</span>
          <select v-model="visibility" class="min-h-11 rounded-sm border border-line bg-surface px-3 text-ink">
            <option value="">{{ t('admin.contentSource.all') }}</option>
            <option v-for="entry in VISIBILITIES" :key="entry" :value="entry">{{ t(`admin.contentSource.visibilities.${entry}`) }}</option>
          </select>
        </label>
        <div class="flex items-end">
          <AppButton variant="secondary" @click="resetFilters">{{ t('admin.contentSource.reset') }}</AppButton>
        </div>
      </form>

      <div class="flex items-center justify-between gap-4">
        <p class="type-meta text-ink-muted">
          {{ t('admin.contentSource.count', { visible: visibleItems.length, total: items.length }) }}
        </p>
        <p class="type-meta text-accent">{{ t('admin.contentSource.readOnlyBadge') }}</p>
      </div>

      <EmptyState v-if="visibleItems.length === 0" :message="t('admin.contentSource.empty')" />

      <div v-else class="overflow-x-auto rounded-md border border-line">
        <table class="w-full min-w-[64rem] border-collapse text-left">
          <thead class="bg-surface/60">
            <tr>
              <th class="type-meta px-4 py-3 text-ink-muted" scope="col">{{ t('admin.contentSource.columns.kind') }}</th>
              <th class="type-meta px-4 py-3 text-ink-muted" scope="col">{{ t('admin.contentSource.columns.title') }}</th>
              <th class="type-meta px-4 py-3 text-ink-muted" scope="col">{{ t('admin.contentSource.columns.id') }}</th>
              <th class="type-meta px-4 py-3 text-ink-muted" scope="col">{{ t('admin.contentSource.columns.locale') }}</th>
              <th class="type-meta px-4 py-3 text-ink-muted" scope="col">{{ t('admin.contentSource.columns.status') }}</th>
              <th class="type-meta px-4 py-3 text-ink-muted" scope="col">{{ t('admin.contentSource.columns.visibility') }}</th>
              <th class="type-meta px-4 py-3 text-ink-muted" scope="col">{{ t('admin.contentSource.columns.updatedAt') }}</th>
              <th class="type-meta px-4 py-3 text-ink-muted" scope="col">{{ t('admin.contentSource.columns.actions') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in visibleItems" :key="`${item.kind}:${item.locale}:${item.id}`" class="border-t border-line align-top">
              <td class="type-meta px-4 py-4 text-ink-secondary">{{ t(`admin.contentSource.kinds.${item.kind}`) }}</td>
              <td class="px-4 py-4">
                <p class="type-small text-ink">{{ item.label }}</p>
                <p class="type-meta mt-1 text-ink-muted">{{ item.file }}</p>
              </td>
              <td class="type-meta break-all px-4 py-4 text-ink-muted">{{ item.id }}</td>
              <td class="type-meta px-4 py-4 text-ink-secondary">{{ item.locale }}</td>
              <td class="px-4 py-4">
                <AppBadge :tone="item.status === 'published' ? 'accent' : 'outline'" uppercase>
                  {{ t(`admin.contentSource.statuses.${item.status}`) }}
                </AppBadge>
              </td>
              <td class="type-meta px-4 py-4 text-ink-secondary">{{ t(`admin.contentSource.visibilities.${item.visibility}`) }}</td>
              <td class="type-meta px-4 py-4 text-ink-muted">{{ item.updatedAt }}</td>
              <td class="px-4 py-4">
                <div class="flex flex-col gap-2">
                  <button class="type-small text-left text-accent-text" type="button" @click="openDetail(item)">
                    {{ t('admin.contentSource.view') }}
                  </button>
                  <a
                    v-if="publicPath(item)"
                    class="type-small text-ink-secondary hover:text-accent"
                    :href="publicPath(item) as string"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {{ t('admin.contentSource.publicPage') }} ↗
                  </a>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <section v-if="detailLoading" aria-live="polite" class="rounded-md border border-line p-5">
        <p class="type-small text-ink-secondary">{{ t('admin.contentSource.detailLoading') }}</p>
      </section>
      <section v-else-if="detailError" class="rounded-md border border-line p-5">
        <p class="type-small text-status-busy">{{ t('admin.contentSource.detailError') }}</p>
      </section>
      <section v-else-if="selected" class="rounded-md border border-line">
        <div class="flex items-start justify-between gap-4 border-b border-line p-5">
          <div>
            <p class="type-meta text-accent">{{ t('admin.contentSource.detailTitle') }}</p>
            <h2 class="type-h3 mt-2">{{ selected.label }}</h2>
          </div>
          <button class="type-small text-ink-secondary hover:text-ink" type="button" @click="selected = null">
            {{ t('admin.contentSource.close') }}
          </button>
        </div>
        <pre class="max-h-[42rem] overflow-auto whitespace-pre-wrap break-words bg-ink p-5 font-mono text-small leading-relaxed text-paper">{{ detailJson }}</pre>
      </section>
    </template>
  </div>
</template>
