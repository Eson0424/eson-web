<script setup lang="ts">
import type { AdminWritingListItem } from '~/services/admin-writing.service'

definePageMeta({ layout: 'admin', middleware: ['admin-auth', 'admin-content-legacy'] })

const { t } = useI18n()
const {
  query,
  items,
  meta,
  status,
  refresh,
  removeWriting,
  removeItems,
  resetFilters,
  updateItems,
} = useAdminWritingList()

const selectedIds = ref<string[]>([])
const pendingDelete = ref<AdminWritingListItem | null>(null)
const bulkDeleteOpen = ref(false)
const isDeleting = ref(false)
const batchBusy = ref(false)
const deleteError = ref<string | null>(null)
const successMessage = ref<string | null>(null)

useSeoMeta({ title: () => `${t('admin.writing.listTitle')} — ESON`, robots: 'noindex, nofollow' })

const allSelected = computed(
  () => items.value.length > 0 && items.value.every((item) => selectedIds.value.includes(item.id)),
)

watch(
  () => items.value.map((item) => item.id).join(','),
  () => {
    const current = new Set(items.value.map((item) => item.id))
    selectedIds.value = selectedIds.value.filter((id) => current.has(id))
  },
)

function toggleAll() {
  selectedIds.value = allSelected.value ? [] : items.value.map((item) => item.id)
}

function toggleItem(id: string) {
  selectedIds.value = selectedIds.value.includes(id)
    ? selectedIds.value.filter((value) => value !== id)
    : [...selectedIds.value, id]
}

function formatDate(value: string) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(value))
}

async function runBulkStatus(nextStatus: 'PUBLISHED' | 'ARCHIVED') {
  if (selectedIds.value.length === 0 || batchBusy.value) return

  batchBusy.value = true
  deleteError.value = null

  try {
    await updateItems([...selectedIds.value], { status: nextStatus })
    successMessage.value =
      nextStatus === 'PUBLISHED'
        ? t('admin.writing.bulkPublished', { count: selectedIds.value.length })
        : t('admin.writing.bulkArchived', { count: selectedIds.value.length })
    selectedIds.value = []
  } catch {
    deleteError.value = t('admin.writing.bulkError')
  } finally {
    batchBusy.value = false
  }
}

function requestDelete(item: AdminWritingListItem) {
  pendingDelete.value = item
  deleteError.value = null
}

async function confirmSingleDelete() {
  if (!pendingDelete.value) return
  isDeleting.value = true
  deleteError.value = null
  try {
    await removeWriting(pendingDelete.value.id)
    pendingDelete.value = null
    successMessage.value = t('admin.writing.deleted')
  } catch {
    deleteError.value = t('admin.writing.errors.delete-failed')
  } finally {
    isDeleting.value = false
  }
}

async function confirmBulkDelete() {
  if (batchBusy.value) return
  batchBusy.value = true
  deleteError.value = null
  try {
    await removeItems([...selectedIds.value])
    successMessage.value = t('admin.writing.bulkDeleted', { count: selectedIds.value.length })
    selectedIds.value = []
    bulkDeleteOpen.value = false
    await refresh()
  } catch {
    deleteError.value = t('admin.writing.errors.delete-failed')
  } finally {
    batchBusy.value = false
  }
}

function changePage(page: number) {
  query.page = page
  selectedIds.value = []
}
</script>

<template>
  <div class="admin-page admin-page--wide">
    <AdminPageHeader
      :description="t('admin.writing.legacyNotice')"
      :kicker="`CONTENT · ARTICLES · ${meta?.total ?? 0} ITEMS`"
      :title="t('admin.writing.listTitle')"
    >
      <template #actions>
        <AppButton :to="'/admin/writing/new'" size="sm" variant="primary">
          <template #leading><AdminIcon name="plus" :size="13" /></template>
          {{ t('admin.writing.newWriting') }}
        </AppButton>
      </template>
    </AdminPageHeader>

    <form class="mb-4 flex flex-wrap items-center gap-2" @submit.prevent="refresh()">
      <label class="relative min-w-[220px] flex-1">
        <span class="sr-only">{{ t('admin.writing.search') }}</span>
        <AdminIcon
          class="absolute left-3 top-1/2 -translate-y-1/2 text-[#606873]"
          name="search"
          :size="13"
        />
        <input
          v-model="query.search"
          class="admin-input h-10 pl-9"
          :placeholder="t('admin.writing.searchPlaceholder')"
          type="search"
        >
      </label>
      <select v-model="query.status" class="admin-select !w-auto min-w-28">
        <option value="">{{ t('admin.writing.allStatus') }}</option>
        <option value="DRAFT">{{ t('admin.writing.status.draft') }}</option>
        <option value="PUBLISHED">{{ t('admin.writing.status.published') }}</option>
        <option value="ARCHIVED">{{ t('admin.writing.status.archived') }}</option>
      </select>
      <select v-model="query.featured" class="admin-select !w-auto min-w-28">
        <option value="">{{ t('admin.writing.allFeatured') }}</option>
        <option value="true">{{ t('admin.writing.featuredOnly') }}</option>
        <option value="false">{{ t('admin.writing.notFeatured') }}</option>
      </select>
      <AppButton size="sm" variant="secondary" @click="resetFilters">
        {{ t('admin.writing.reset') }}
      </AppButton>
    </form>

    <div
      v-if="selectedIds.length > 0"
      class="mb-3 flex flex-wrap items-center justify-between gap-3"
    >
      <div class="admin-selection-bar">
        <span class="font-mono text-[10px] text-[#a8b0b9]">
          {{ t('admin.writing.selected', { count: selectedIds.length }) }}
        </span>
        <button :disabled="batchBusy" type="button" @click="runBulkStatus('PUBLISHED')">
          <AdminIcon name="check" :size="12" />
          {{ t('admin.writing.bulkPublish') }}
        </button>
        <button :disabled="batchBusy" type="button" @click="runBulkStatus('ARCHIVED')">
          {{ t('admin.writing.bulkArchive') }}
        </button>
        <button :disabled="batchBusy" type="button" @click="bulkDeleteOpen = true">
          <AdminIcon name="trash" :size="12" />
          {{ t('admin.writing.bulkDelete') }}
        </button>
        <button :disabled="batchBusy" type="button" @click="selectedIds = []">
          {{ t('admin.writing.cancelSelection') }}
        </button>
      </div>
      <p v-if="batchBusy" class="font-mono text-[10px] text-[#4be4c4]">{{ t('admin.writing.updating') }}</p>
    </div>

    <p
      v-if="deleteError"
      class="mb-3 rounded border border-[#5b252b] bg-[#1a0d10] px-3 py-2 text-xs text-[#ff7c84]"
      role="alert"
    >
      {{ deleteError }}
    </p>

    <div v-if="status === 'pending'" class="admin-loading">{{ t('admin.writing.loading') }}</div>

    <div v-else-if="status === 'error'" class="admin-panel p-6">
      <p class="text-sm text-[#ff7c84]">{{ t('admin.writing.loadError') }}</p>
      <AppButton class="mt-4" variant="secondary" @click="refresh">
        {{ t('states.retry') }}
      </AppButton>
    </div>

    <div v-else-if="items.length === 0" class="admin-panel grid min-h-48 place-items-center p-8 text-center">
      <div>
        <p class="text-sm text-[#9ba2ab]">{{ t('admin.writing.empty') }}</p>
        <p class="mt-2 text-xs text-[#5f6771]">{{ t('admin.writing.emptyLegacyHint') }}</p>
      </div>
    </div>

    <template v-else>
      <div class="admin-table-wrap hidden desktop:block">
        <table class="admin-table">
          <caption class="sr-only">{{ t('admin.writing.listTitle') }}</caption>
          <thead>
            <tr>
              <th class="!w-10">
                <input
                  :aria-label="t('admin.writing.selectAll')"
                  :checked="allSelected"
                  type="checkbox"
                  @change="toggleAll"
                >
              </th>
              <th>{{ t('admin.writing.columns.title') }}</th>
              <th>{{ t('admin.writing.columns.taxonomy') }}</th>
              <th>{{ t('admin.writing.columns.status') }}</th>
              <th>{{ t('admin.writing.columns.locales') }}</th>
              <th>{{ t('admin.writing.columns.updatedAt') }}</th>
              <th class="text-right">{{ t('admin.writing.columns.actions') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="item in items"
              :key="item.id"
              :aria-selected="selectedIds.includes(item.id) ? 'true' : 'false'"
            >
              <td>
                <input
                  :aria-label="t('admin.writing.selectItem', { title: item.title })"
                  :checked="selectedIds.includes(item.id)"
                  type="checkbox"
                  @change="toggleItem(item.id)"
                >
              </td>
              <td class="min-w-[240px]">
                <NuxtLink
                  class="block max-w-[360px] truncate text-[12px] font-medium text-[#d5d9dd] hover:text-white"
                  :to="`/admin/writing/${item.id}/edit`"
                >
                  {{ item.title || t('admin.writing.untitled') }}
                </NuxtLink>
                <div class="mt-1 flex flex-wrap items-center gap-2 font-mono text-[8px] text-[#555d67]">
                  <span>{{ item.slug }}</span>
                  <span aria-hidden="true">·</span>
                  <span>{{ formatDate(item.updatedAt) }}</span>
                  <span v-if="item.featured" class="text-[#d5b96d]">FEATURED</span>
                </div>
              </td>
              <td>
                <div class="flex max-w-[220px] flex-wrap gap-1">
                  <span
                    v-for="entry in [...item.categories, ...item.tags].slice(0, 4)"
                    :key="entry.id"
                    class="admin-tag"
                  >
                    #{{ entry.name }}
                  </span>
                  <span v-if="item.categories.length + item.tags.length === 0" class="text-[#505761]">—</span>
                </div>
              </td>
              <td>
                <span
                  class="admin-status"
                  :class="`admin-status--${item.status.toLowerCase()}`"
                >
                  {{ t(`admin.writing.status.${item.status.toLowerCase()}`) }}
                </span>
              </td>
              <td>
                <div class="flex items-center gap-1.5">
                  <span
                    :class="item.translationStatus['zh-CN'] ? 'border-[#25433e] text-[#7faaa2]' : 'border-[#4b2a2e] text-[#be7379]'"
                    class="rounded border px-1.5 py-0.5 font-mono text-[8px]"
                  >
                    ZH
                  </span>
                  <span
                    :class="item.translationStatus['en-US'] ? 'border-[#25433e] text-[#7faaa2]' : 'border-[#4b2a2e] text-[#be7379]'"
                    class="rounded border px-1.5 py-0.5 font-mono text-[8px]"
                  >
                    EN
                  </span>
                </div>
              </td>
              <td class="whitespace-nowrap font-mono text-[9px] text-[#68707a]">
                {{ formatDate(item.updatedAt) }}
              </td>
              <td>
                <div class="flex items-center justify-end gap-3">
                  <NuxtLink class="admin-action" :to="`/admin/writing/${item.id}/edit`">
                    <AdminIcon name="edit" :size="12" />
                    {{ t('admin.writing.edit') }}
                  </NuxtLink>
                  <button class="admin-action admin-action--danger" type="button" @click="requestDelete(item)">
                    <AdminIcon name="trash" :size="12" />
                    <span class="sr-only">{{ t('admin.writing.delete') }}</span>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <ul class="flex list-none flex-col gap-2 desktop:hidden">
        <li
          v-for="item in items"
          :key="`mobile-${item.id}`"
          class="admin-panel p-4"
          :class="selectedIds.includes(item.id) ? 'border-[#2f6e66]' : ''"
        >
          <div class="flex items-start gap-3">
            <input
              class="mt-0.5 size-4 shrink-0"
              :aria-label="t('admin.writing.selectItem', { title: item.title })"
              :checked="selectedIds.includes(item.id)"
              type="checkbox"
              @change="toggleItem(item.id)"
            >
            <div class="min-w-0 flex-1">
              <NuxtLink
                class="block truncate text-[13px] font-medium text-[#d5d9dd]"
                :to="`/admin/writing/${item.id}/edit`"
              >
                {{ item.title || t('admin.writing.untitled') }}
              </NuxtLink>
              <p class="mt-1 truncate font-mono text-[8px] text-[#59616b]">
                {{ item.slug }} · {{ formatDate(item.updatedAt) }}
              </p>
            </div>
            <span class="admin-status shrink-0" :class="`admin-status--${item.status.toLowerCase()}`">
              {{ t(`admin.writing.status.${item.status.toLowerCase()}`) }}
            </span>
          </div>
          <div class="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#171b21] pt-3">
            <div class="flex flex-wrap gap-1">
              <span
                v-for="entry in [...item.categories, ...item.tags].slice(0, 3)"
                :key="entry.id"
                class="admin-tag"
              >
                #{{ entry.name }}
              </span>
            </div>
            <div class="flex items-center gap-3">
              <NuxtLink class="admin-action" :to="`/admin/writing/${item.id}/edit`">
                {{ t('admin.writing.edit') }}
              </NuxtLink>
              <button class="admin-action admin-action--danger" type="button" @click="requestDelete(item)">
                <AdminIcon name="trash" :size="12" />
                <span class="sr-only">{{ t('admin.writing.delete') }}</span>
              </button>
            </div>
          </div>
        </li>
      </ul>

      <div class="mt-4">
        <AdminPagination
          v-if="meta && meta.totalPages > 0"
          :label="t('admin.writing.pagination')"
          :page="meta.page"
          :total="meta.total"
          :total-pages="meta.totalPages"
          @change="changePage"
        />
      </div>
    </template>

    <AdminConfirmDialog
      :busy="isDeleting"
      :cancel-label="t('admin.writing.deleteCancel')"
      :confirm-label="t('admin.writing.deleteConfirm')"
      :description="pendingDelete ? t('admin.writing.deleteBody', { title: pendingDelete.title, slug: pendingDelete.slug }) : ''"
      :error="deleteError"
      :open="Boolean(pendingDelete)"
      :title="t('admin.writing.deleteTitle')"
      danger
      @close="pendingDelete = null"
      @confirm="confirmSingleDelete"
    />

    <AdminConfirmDialog
      :busy="batchBusy"
      :cancel-label="t('admin.writing.deleteCancel')"
      :confirm-label="t('admin.writing.deleteConfirm')"
      :description="t('admin.writing.bulkDeleteBody', { count: selectedIds.length })"
      :error="deleteError"
      :open="bulkDeleteOpen"
      :title="t('admin.writing.bulkDelete')"
      danger
      @close="bulkDeleteOpen = false"
      @confirm="confirmBulkDelete"
    />

    <Transition name="menu">
      <div v-if="successMessage" class="admin-toast" role="status">
        <AdminIcon name="check" :size="14" />
        {{ successMessage }}
      </div>
    </Transition>
  </div>
</template>
