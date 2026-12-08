<script setup lang="ts">
import type { AdminMediaItem } from '~/services/admin-media.service'
import { formatDimensions, formatFileSize, formatMediaDate, mediaDisplayName } from '~/utils/media'

definePageMeta({ layout: 'admin', middleware: 'admin-auth' })

const { t } = useI18n()
const {
  query,
  items,
  meta,
  status,
  refresh,
  isUploading,
  uploadErrorKey,
  uploadSuccess,
  uploadFile,
  resetUploadFeedback,
  editingItem,
  editingAlt,
  isSavingAlt,
  altErrorKey,
  openAltEditor,
  closeAltEditor,
  saveAlt,
  pendingDelete,
  isDeleting,
  deleteErrorKey,
  deleteReferences,
  openDeleteDialog,
  closeDeleteDialog,
  confirmDelete,
} = useAdminMediaLibrary()

const selectedId = ref<string | null>(null)
const mediaFilter = ref('')
const typeFilter = ref('')
const showUpload = ref(false)
const successMessage = ref<string | null>(null)
const copyError = ref<string | null>(null)
const uploadDialog = useTemplateRef<HTMLElement>('uploadDialog')
const uploadDialogFirst = useTemplateRef<HTMLButtonElement>('uploadDialogFirst')
const { handleKeydown: trapUploadFocus } = useDialogFocusTrap(() => uploadDialog.value)

useSeoMeta({ title: () => `${t('admin.nav.media')} — ESON`, robots: 'noindex, nofollow' })

const mediaTypes = computed(() => [...new Set(items.value.map((item) => item.mimeType))].sort())

const visibleItems = computed(() => {
  const needle = mediaFilter.value.trim().toLowerCase()

  return items.value.filter((item) => {
    if (typeFilter.value && item.mimeType !== typeFilter.value) return false
    if (!needle) return true
    return [item.filename, item.originalFilename, item.alt, mediaDisplayName(item)]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(needle))
  })
})

const selectedItem = computed(
  () => visibleItems.value.find((item) => item.id === selectedId.value)
    ?? items.value.find((item) => item.id === selectedId.value)
    ?? null,
)

const pageBytes = computed(() => items.value.reduce((sum, item) => sum + (item.size ?? 0), 0))
const pageCapacity = computed(() => Math.max(1, (meta.value?.pageSize ?? 24) * 10 * 1024 * 1024))
const pageUsage = computed(() => Math.min(100, (pageBytes.value / pageCapacity.value) * 100))

const selectedInitial = computed(() =>
  mediaDisplayName(selectedItem.value ?? {} as AdminMediaItem).slice(0, 1).toUpperCase(),
)

watch(
  () => items.value.map((item) => item.id).join(','),
  () => {
    if (selectedItem.value) return
    selectedId.value = items.value[0]?.id ?? null
  },
  { immediate: true },
)

watch(uploadSuccess, (success) => {
  if (!success) return
  showUpload.value = false
  successMessage.value = t('admin.media.uploadSuccess')
})

async function handleUpload(payload: { file: File; alt: string }) {
  await uploadFile(payload.file, payload.alt)
}

async function openUpload() {
  resetUploadFeedback()
  showUpload.value = true
  await nextTick()
  uploadDialogFirst.value?.focus()
}

function closeUpload() {
  if (!isUploading.value) showUpload.value = false
}

function handleUploadKeydown(event: KeyboardEvent) {
  if (!showUpload.value) return

  if (event.key === 'Escape') {
    closeUpload()
    return
  }

  trapUploadFocus(event)
}

onMounted(() => document.addEventListener('keydown', handleUploadKeydown, true))
onBeforeUnmount(() => document.removeEventListener('keydown', handleUploadKeydown, true))

async function saveSelectedAlt() {
  if (!selectedItem.value) return
  openAltEditor(selectedItem.value)
  await nextTick()
}

async function confirmSelectedDelete() {
  if (!selectedItem.value) return
  openDeleteDialog(selectedItem.value)
}

async function copySelectedUrl() {
  if (!selectedItem.value) return
  copyError.value = null

  try {
    await navigator.clipboard.writeText(selectedItem.value.url)
    successMessage.value = t('admin.media.urlCopied')
  } catch {
    copyError.value = t('admin.media.copyError')
  }
}

async function handleAltSave() {
  const saved = await saveAlt()
  if (saved) successMessage.value = t('admin.media.altSaved')
}

async function handleDeleteConfirm() {
  const deleted = await confirmDelete()
  if (deleted) successMessage.value = t('admin.media.deleteSuccess')
}

function changePage(page: number) {
  query.page = page
  selectedId.value = null
}
</script>

<template>
  <div class="admin-page admin-page--wide">
    <AdminPageHeader
      :description="t('admin.media.listLede')"
      :kicker="`MEDIA · LIBRARY · ${meta?.total ?? 0} FILES`"
      :title="t('admin.media.listTitle')"
    >
      <template #actions>
        <AppButton size="sm" variant="primary" @click="openUpload">
          <template #leading><AdminIcon name="upload" :size="13" /></template>
          {{ t('admin.media.uploadTitle') }}
        </AppButton>
      </template>
    </AdminPageHeader>

    <section class="admin-panel mb-4 p-4">
      <div class="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p class="font-mono text-[9px] uppercase tracking-[.1em] text-[#626a75]">
            {{ t('admin.media.storage') }}
          </p>
          <p class="mt-2 text-lg font-medium text-white">
            {{ formatFileSize(pageBytes) }}
            <span class="ml-2 text-[10px] font-normal text-[#5f6771]">
              / {{ t('admin.media.pageCapacity', { count: meta?.pageSize ?? items.length }) }}
            </span>
          </p>
        </div>
        <p class="font-mono text-[9px] text-[#646c76]">
          {{ pageUsage.toFixed(1) }}% · {{ items.length }} FILES
        </p>
      </div>
      <div class="admin-storage-bar mt-4">
        <span :style="{ width: `${Math.max(2, pageUsage)}%` }" />
      </div>
    </section>

    <div class="mb-4 flex flex-wrap items-center gap-2">
      <label class="relative min-w-[220px] flex-1">
        <span class="sr-only">{{ t('admin.media.search') }}</span>
        <AdminIcon class="absolute left-3 top-1/2 -translate-y-1/2 text-[#606873]" name="search" :size="13" />
        <input
          v-model="mediaFilter"
          class="admin-input h-10 pl-9"
          :placeholder="t('admin.media.searchPlaceholder')"
          type="search"
        >
      </label>
      <select v-model="typeFilter" class="admin-select !w-auto min-w-32">
        <option value="">{{ t('admin.media.allTypes') }}</option>
        <option v-for="type in mediaTypes" :key="type" :value="type">{{ type }}</option>
      </select>
      <AppButton size="sm" variant="secondary" @click="openUpload">
        {{ t('admin.media.bulkManage') }}
      </AppButton>
    </div>

    <div v-if="status === 'pending'" class="admin-loading">{{ t('admin.media.loading') }}</div>

    <div v-else-if="status === 'error'" class="admin-panel p-6">
      <p class="text-sm text-[#ff7c84]">{{ t('admin.media.loadError') }}</p>
      <AppButton class="mt-4" variant="secondary" @click="refresh">{{ t('states.retry') }}</AppButton>
    </div>

    <div v-else-if="items.length === 0" class="admin-panel grid min-h-48 place-items-center p-8 text-center">
      <div>
        <p class="text-sm text-[#9ba2ab]">{{ t('admin.media.empty') }}</p>
        <p class="mt-2 text-xs text-[#5f6771]">{{ t('admin.media.emptyHint') }}</p>
      </div>
    </div>

    <div v-else class="grid items-start gap-4 desktop:grid-cols-[minmax(0,1fr)_310px]">
      <div>
        <div v-if="visibleItems.length === 0" class="admin-panel grid min-h-48 place-items-center p-8 text-center">
          <p class="text-sm text-[#8f969f]">{{ t('admin.media.noFilteredItems') }}</p>
        </div>
        <MediaGrid v-else :items="visibleItems" :selected-id="selectedId" @select="selectedId = $event.id" />

        <div v-if="meta && meta.totalPages > 0" class="mt-5">
          <AdminPagination
            :label="t('admin.media.pagination')"
            :page="meta.page"
            :total="meta.total"
            :total-pages="meta.totalPages"
            @change="changePage"
          />
        </div>
      </div>

      <aside class="admin-panel sticky top-[70px] overflow-hidden" aria-label="Media details">
        <div class="border-b border-[#171b21] px-4 py-3">
          <p class="admin-kicker">DETAILS / {{ t('admin.media.details') }}</p>
        </div>

        <div v-if="selectedItem" class="flex flex-col">
          <div class="admin-media-thumb !aspect-[4/3] border-b border-[#171b21]">
            <img :alt="selectedItem.alt || mediaDisplayName(selectedItem)" :src="selectedItem.url">
          </div>
          <div class="p-4">
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0">
                <p class="truncate text-xs font-medium text-[#d1d5da]">{{ mediaDisplayName(selectedItem) }}</p>
                <p class="mt-1 font-mono text-[8px] text-[#59616b]">{{ selectedItem.mimeType }}</p>
              </div>
              <span class="grid size-7 shrink-0 place-items-center rounded bg-[#122b29] font-mono text-[10px] text-[#4be4c4]">
                {{ selectedInitial }}
              </span>
            </div>

            <dl class="mt-4 grid gap-2.5 border-t border-[#171b21] pt-4 text-[10px]">
              <div class="flex justify-between gap-3">
                <dt class="text-[#606873]">{{ t('admin.media.dimensions') }}</dt>
                <dd class="font-mono text-[#a7aeb6]">{{ formatDimensions(selectedItem.width, selectedItem.height) }}</dd>
              </div>
              <div class="flex justify-between gap-3">
                <dt class="text-[#606873]">{{ t('admin.media.fileSize') }}</dt>
                <dd class="font-mono text-[#a7aeb6]">{{ formatFileSize(selectedItem.size) }}</dd>
              </div>
              <div class="flex justify-between gap-3">
                <dt class="text-[#606873]">{{ t('admin.media.type') }}</dt>
                <dd class="font-mono text-[#a7aeb6]">{{ selectedItem.mimeType }}</dd>
              </div>
              <div class="flex justify-between gap-3">
                <dt class="text-[#606873]">{{ t('admin.media.labels.createdAt') }}</dt>
                <dd class="font-mono text-[#a7aeb6]">{{ formatMediaDate(selectedItem.createdAt) }}</dd>
              </div>
            </dl>

            <div class="mt-4 border-t border-[#171b21] pt-4">
              <p class="font-mono text-[9px] uppercase tracking-[.1em] text-[#606873]">
                {{ t('admin.media.altInputLabel') }}
              </p>
              <p class="mt-2 line-clamp-3 text-[10px] leading-5 text-[#8e959e]">
                {{ selectedItem.alt || t('admin.media.noAlt') }}
              </p>
            </div>

            <div class="mt-5 flex flex-col gap-2">
              <button
                class="flex min-h-10 items-center justify-center gap-2 rounded bg-[#f4f5f5] text-[11px] font-medium text-[#080a0d] hover:bg-white"
                type="button"
                @click="copySelectedUrl"
              >
                {{ t('admin.media.copyUrl') }}
              </button>
              <button
                class="flex min-h-10 items-center justify-center gap-2 rounded border border-[#2a3038] text-[11px] text-[#bdc2c8] hover:border-[#3c4550] hover:text-white"
                type="button"
                @click="saveSelectedAlt"
              >
                <AdminIcon name="edit" :size="12" />
                {{ t('admin.media.editAction') }}
              </button>
              <button
                class="flex min-h-10 items-center justify-center gap-2 rounded border border-[#5b272d] text-[11px] text-[#ff7c84] hover:bg-[#1a0d10]"
                type="button"
                @click="confirmSelectedDelete"
              >
                <AdminIcon name="trash" :size="12" />
                {{ t('admin.media.deleteAction') }}
              </button>
            </div>
            <p v-if="copyError" class="mt-3 text-[10px] text-[#ff7c84]" role="alert">{{ copyError }}</p>
          </div>
        </div>
        <p v-else class="p-8 text-center text-xs text-[#646c76]">{{ t('admin.media.selectHint') }}</p>
      </aside>
    </div>

    <Transition name="menu">
      <div v-if="showUpload" class="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
        <section
          ref="uploadDialog"
          aria-labelledby="media-upload-title"
          aria-modal="true"
          class="admin-panel w-full max-w-[620px] overflow-hidden"
          role="dialog"
        >
          <header class="flex items-center justify-between gap-4 border-b border-[#171b21] px-5 py-4">
            <div>
              <p class="admin-kicker">MEDIA / UPLOAD</p>
              <h2 id="media-upload-title" class="mt-1 text-lg font-semibold text-white">
                {{ t('admin.media.uploadTitle') }}
              </h2>
            </div>
            <button ref="uploadDialogFirst" aria-label="Close" class="admin-icon-button" type="button" @click="closeUpload">
              <AdminIcon name="close" :size="13" />
            </button>
          </header>
          <div class="p-4">
            <MediaUploadPanel
              :error-key="uploadErrorKey"
              :is-uploading="isUploading"
              :success="uploadSuccess"
              @upload="handleUpload"
            />
          </div>
        </section>
      </div>
    </Transition>

    <MediaAltDialog
      v-if="editingItem"
      v-model:alt="editingAlt"
      :error-key="altErrorKey"
      :is-saving="isSavingAlt"
      :item="editingItem"
      @close="closeAltEditor"
      @save="handleAltSave"
    />

    <MediaDeleteDialog
      v-if="pendingDelete"
      :error-key="deleteErrorKey"
      :is-deleting="isDeleting"
      :item="pendingDelete"
      :references="deleteReferences"
      @close="closeDeleteDialog"
      @confirm="handleDeleteConfirm"
    />

    <Transition name="menu">
      <div v-if="successMessage" class="admin-toast" role="status">
        <AdminIcon name="check" :size="14" />
        {{ successMessage }}
        <button aria-label="Dismiss" class="ml-2 text-[#84cabe]" type="button" @click="successMessage = null">×</button>
      </div>
    </Transition>
  </div>
</template>
