<script setup lang="ts">
import type { AdminWorkListItem } from '~/services/admin-work.service'

definePageMeta({ layout: 'admin', middleware: ['admin-auth', 'admin-content-legacy'] })

const { t } = useI18n()
const { query, items, meta, status, refresh, removeWork, resetFilters } = useAdminWorkList()
const preview = useAdminWorkPreview()

const selected = ref<AdminWorkListItem | null>(null)
const pendingDelete = ref<AdminWorkListItem | null>(null)
const isDeleting = ref(false)
const deleteError = ref<string | null>(null)
const drawer = useTemplateRef<HTMLElement>('drawer')
const {
  handleKeydown: trapDrawerFocus,
  rememberTrigger: rememberDrawerTrigger,
  restoreTrigger: restoreDrawerTrigger,
} = useDialogFocusTrap(() => drawer.value)

useSeoMeta({ title: () => `${t('admin.work.listTitle')} — ESON`, robots: 'noindex, nofollow' })

const selectedTranslation = computed(() =>
  preview.detail.value?.translations.find((entry) => entry.locale === 'zh-CN')
  ?? preview.detail.value?.translations[0]
  ?? null,
)

async function openProject(item: AdminWorkListItem) {
  rememberDrawerTrigger()
  selected.value = item
  await preview.load(item.id)
  await nextTick()
  drawer.value?.querySelector<HTMLElement>('button, a[href]')?.focus()
}

function closeProject() {
  selected.value = null
  preview.clear()
  restoreDrawerTrigger()
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && !pendingDelete.value) {
    closeProject()
    return
  }

  if (event.key === 'Tab' && selected.value) {
    trapDrawerFocus(event)
  }
}

function requestDelete(item: AdminWorkListItem) {
  pendingDelete.value = item
  deleteError.value = null
}

async function confirmDelete() {
  if (!pendingDelete.value) return

  isDeleting.value = true
  deleteError.value = null

  try {
    await removeWork(pendingDelete.value.id)
    if (selected.value?.id === pendingDelete.value.id) closeProject()
    pendingDelete.value = null
  } catch {
    deleteError.value = t('admin.work.errors.delete-failed')
  } finally {
    isDeleting.value = false
  }
}

function formatDate(value: string | null | undefined) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(value))
}

function changePage(page: number) {
  query.page = page
  closeProject()
}

onMounted(() => document.addEventListener('keydown', handleKeydown))
onBeforeUnmount(() => document.removeEventListener('keydown', handleKeydown))
</script>

<template>
  <div class="admin-page">
    <AdminPageHeader
      :description="t('admin.work.listLede')"
      :kicker="`PROJECTS · ${meta?.total ?? 0} ITEMS`"
      :title="t('admin.work.listTitle')"
    >
      <template #actions>
        <AppButton :to="'/admin/work/new'" size="sm" variant="primary">
          <template #leading><AdminIcon name="plus" :size="13" /></template>
          {{ t('admin.work.newWork') }}
        </AppButton>
      </template>
    </AdminPageHeader>

    <form class="mb-5 flex flex-wrap items-center gap-2" @submit.prevent="refresh()">
      <label class="relative min-w-[220px] flex-1">
        <span class="sr-only">{{ t('admin.work.search') }}</span>
        <AdminIcon class="absolute left-3 top-1/2 -translate-y-1/2 text-[#606873]" name="search" :size="13" />
        <input
          v-model="query.search"
          class="admin-input h-10 pl-9"
          :placeholder="t('admin.work.searchPlaceholder')"
          type="search"
        >
      </label>
      <select v-model="query.status" class="admin-select !w-auto min-w-28">
        <option value="">{{ t('admin.work.allStatus') }}</option>
        <option value="DRAFT">{{ t('admin.work.status.draft') }}</option>
        <option value="PUBLISHED">{{ t('admin.work.status.published') }}</option>
        <option value="ARCHIVED">{{ t('admin.work.status.archived') }}</option>
      </select>
      <select v-model="query.featured" class="admin-select !w-auto min-w-28">
        <option value="">{{ t('admin.work.allFeatured') }}</option>
        <option value="true">{{ t('admin.work.featuredOnly') }}</option>
        <option value="false">{{ t('admin.work.notFeatured') }}</option>
      </select>
      <AppButton size="sm" variant="secondary" @click="resetFilters">{{ t('admin.work.reset') }}</AppButton>
    </form>

    <div v-if="status === 'pending'" class="admin-loading">{{ t('admin.work.loading') }}</div>

    <div v-else-if="status === 'error'" class="admin-panel p-6">
      <p class="text-sm text-[#ff7c84]">{{ t('admin.work.loadError') }}</p>
      <AppButton class="mt-4" variant="secondary" @click="refresh">{{ t('states.retry') }}</AppButton>
    </div>

    <div v-else-if="items.length === 0" class="admin-panel grid min-h-48 place-items-center p-8 text-center">
      <div>
        <p class="text-sm text-[#9ba2ab]">{{ t('admin.work.empty') }}</p>
        <p class="mt-2 text-xs text-[#5f6771]">{{ t('admin.work.emptyHint') }}</p>
      </div>
    </div>

    <div v-else class="flex flex-col gap-2">
      <article
        v-for="(item, index) in items"
        :key="item.id"
        class="admin-panel group grid min-h-[78px] cursor-pointer grid-cols-[38px_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 transition-colors hover:border-[#343c46] hover:bg-[#0b0e12]"
        tabindex="0"
        @click="openProject(item)"
        @keydown.enter="openProject(item)"
        @keydown.space.prevent="openProject(item)"
      >
        <span class="font-mono text-[10px] text-[#515862]">[{{ String(index + 1).padStart(2, '0') }}]</span>
        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-2">
            <h2 class="truncate text-[14px] font-medium text-[#d3d7dc] group-hover:text-white">
              {{ item.title || t('admin.work.untitled') }}
            </h2>
            <span v-if="item.featured" class="text-[#d8ba6b]" title="Featured">✦</span>
          </div>
          <div class="mt-2 flex flex-wrap items-center gap-2">
            <span class="font-mono text-[8px] text-[#565e69]">{{ item.slug }}</span>
            <span v-for="entry in [...item.categories, ...item.tags].slice(0, 3)" :key="entry.id" class="admin-tag">
              #{{ entry.name }}
            </span>
          </div>
        </div>
        <div class="flex items-center gap-5">
          <div class="hidden min-w-[110px] tablet:block">
            <div class="flex items-center justify-between font-mono text-[8px] text-[#555d67]">
              <span>{{ t('admin.work.translationProgress') }}</span>
              <span class="text-[#7f8791]">
                {{ Math.round((Object.values(item.translationStatus).filter(Boolean).length / Math.max(1, Object.values(item.translationStatus).length)) * 100) }}%
              </span>
            </div>
            <div class="mt-2 h-px bg-[#22272e]">
              <span
                class="block h-px bg-[#4be4c4]"
                :style="{ width: `${Math.round((Object.values(item.translationStatus).filter(Boolean).length / Math.max(1, Object.values(item.translationStatus).length)) * 100)}%` }"
              />
            </div>
          </div>
          <div class="hidden min-w-[90px] desktop:block">
            <span class="admin-status" :class="`admin-status--${item.status.toLowerCase()}`">
              {{ t(`admin.work.status.${item.status.toLowerCase()}`) }}
            </span>
            <p class="mt-1 font-mono text-[8px] text-[#505761]">{{ formatDate(item.updatedAt) }}</p>
          </div>
          <div class="flex items-center gap-3" @click.stop>
            <button class="admin-action" type="button" @click="openProject(item)">
              {{ t('admin.work.details') }}
            </button>
            <NuxtLink class="admin-action" :to="`/admin/work/${item.id}/edit`">
              {{ t('admin.work.edit') }}
            </NuxtLink>
            <button class="admin-action admin-action--danger" type="button" @click="requestDelete(item)">
              <AdminIcon name="trash" :size="12" />
              <span class="sr-only">{{ t('admin.work.delete') }}</span>
            </button>
          </div>
        </div>
      </article>
    </div>

    <div v-if="meta && meta.totalPages > 0" class="mt-5">
      <AdminPagination
        :label="t('admin.work.pagination')"
        :page="meta.page"
        :total="meta.total"
        :total-pages="meta.totalPages"
        @change="changePage"
      />
    </div>

    <footer class="admin-page-footer">
      <span>© 2026 ESON · VERSION 2.4.0</span>
      <span>{{ t('admin.work.storageBoundary') }}</span>
    </footer>

    <Transition name="menu">
      <div
        v-if="selected"
        class="fixed inset-0 z-[var(--z-overlay)] bg-black/45 backdrop-blur-[2px]"
        @click="closeProject"
      />
    </Transition>

    <Transition name="menu">
      <aside
        v-if="selected"
        ref="drawer"
        aria-labelledby="project-preview-title"
        aria-modal="true"
        class="admin-drawer fixed inset-y-0 right-0 z-[calc(var(--z-overlay)+1)] flex w-full max-w-[430px] flex-col"
        role="dialog"
      >
        <header class="flex min-h-[52px] items-center gap-2 border-b border-[#171b21] px-4">
          <div class="flex gap-1.5" aria-hidden="true">
            <span class="size-1.5 rounded-full bg-[#e46a72]" />
            <span class="size-1.5 rounded-full bg-[#d8b45c]" />
            <span class="size-1.5 rounded-full bg-[#4dbb93]" />
          </div>
          <p class="ml-2 font-mono text-[8px] tracking-[.07em] text-[#59616b]">eson@admin - project/edit</p>
          <button aria-label="Close" class="admin-icon-button ml-auto" type="button" @click="closeProject">
            <AdminIcon name="close" :size="13" />
          </button>
        </header>

        <div class="flex-1 overflow-y-auto p-6">
          <p class="admin-kicker">PROJECT / DETAIL</p>
          <h2 id="project-preview-title" class="mt-2 text-[23px] font-semibold text-white">
            {{ selected.title }}
          </h2>

          <div v-if="preview.status.value === 'pending'" class="admin-loading">{{ t('admin.work.loadingDetail') }}</div>
          <p v-else-if="preview.status.value === 'error'" class="mt-5 rounded border border-[#5b252b] bg-[#1a0d10] p-3 text-xs text-[#ff7c84]">
            {{ t('admin.work.errors.load-failed') }}
          </p>
          <template v-else>
            <dl class="mt-7 grid gap-4">
              <div class="admin-editor-section">
                <dt class="font-mono text-[9px] uppercase tracking-[.1em] text-[#616974]">{{ t('admin.work.form.slug') }}</dt>
                <dd class="mt-2 break-all font-mono text-[11px] text-[#c4c9cf]">{{ selected.slug }}</dd>
              </div>
              <div>
                <dt class="font-mono text-[9px] uppercase tracking-[.1em] text-[#616974]">{{ t('admin.work.form.summary') }}</dt>
                <dd class="mt-2 text-xs leading-6 text-[#9299a2]">
                  {{ selectedTranslation?.summary || t('admin.work.noSummary') }}
                </dd>
              </div>
              <div>
                <dt class="font-mono text-[9px] uppercase tracking-[.1em] text-[#616974]">{{ t('admin.work.form.taxonomy') }}</dt>
                <dd class="mt-2 flex flex-wrap gap-1.5">
                  <span v-for="entry in [...selected.categories, ...selected.tags]" :key="entry.id" class="admin-tag">
                    #{{ entry.name }}
                  </span>
                  <span v-if="selected.categories.length + selected.tags.length === 0" class="text-xs text-[#5f6771]">—</span>
                </dd>
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div class="admin-editor-section">
                  <dt class="font-mono text-[9px] uppercase tracking-[.1em] text-[#616974]">{{ t('admin.work.form.status') }}</dt>
                  <dd class="mt-2">
                    <span class="admin-status" :class="`admin-status--${selected.status.toLowerCase()}`">
                      {{ t(`admin.work.status.${selected.status.toLowerCase()}`) }}
                    </span>
                  </dd>
                </div>
                <div class="admin-editor-section">
                  <dt class="font-mono text-[9px] uppercase tracking-[.1em] text-[#616974]">{{ t('admin.work.columns.updatedAt') }}</dt>
                  <dd class="mt-2 font-mono text-[10px] text-[#a6adb5]">{{ formatDate(selected.updatedAt) }}</dd>
                </div>
              </div>
            </dl>
          </template>
        </div>

        <footer class="border-t border-[#171b21] p-4">
          <AppButton block :to="`/admin/work/${selected.id}/edit`" variant="primary">
            {{ t('admin.work.editProject') }}
          </AppButton>
        </footer>
      </aside>
    </Transition>

    <AdminConfirmDialog
      :busy="isDeleting"
      :cancel-label="t('admin.work.deleteCancel')"
      :confirm-label="t('admin.work.deleteConfirm')"
      :description="pendingDelete ? t('admin.work.deleteBody', { title: pendingDelete.title, slug: pendingDelete.slug }) : ''"
      :error="deleteError"
      :open="Boolean(pendingDelete)"
      :title="t('admin.work.deleteTitle')"
      danger
      @close="pendingDelete = null"
      @confirm="confirmDelete"
    />

  </div>
</template>
