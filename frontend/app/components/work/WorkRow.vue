<script setup lang="ts">
import type { WorkSummary } from '~/types/content'
import { statusTone } from '~/utils/aurora'

const { item, index } = defineProps<{
  item: WorkSummary
  index: number
}>()

const { t } = useI18n()
const position = reactive({ x: 0, y: 0 })
const previewVisible = ref(false)

const TONE_DOT = {
  teal: 'bg-aurora-teal shadow-[0_0_8px_rgba(94,234,212,0.5)]',
  blue: 'bg-aurora-blue shadow-[0_0_8px_rgba(96,165,250,0.5)]',
  violet: 'bg-aurora-violet shadow-[0_0_8px_rgba(167,139,250,0.5)]',
  neutral: 'bg-mist',
} as const

const TONE_TEXT = {
  teal: 'text-aurora-teal',
  blue: 'text-aurora-blue',
  violet: 'text-aurora-violet',
  neutral: 'text-mist',
} as const

const tone = computed(() => statusTone(item.projectStatus))

function handleMouseMove(event: MouseEvent) {
  if (!window.matchMedia('(hover: hover)').matches) return

  position.x = Math.min(event.clientX + 20, window.innerWidth - 340)
  position.y = Math.min(Math.max(event.clientY - 100, 12), window.innerHeight - 220)
  previewVisible.value = true
}

function hidePreview() {
  previewVisible.value = false
}
</script>

<template>
  <NuxtLink
    :aria-label="`${item.title} — ${t('work.viewCaseStudy')}`"
    :to="`/work/${item.slug}`"
    class="aurora-work-row group"
    @mouseleave="hidePreview"
    @mousemove="handleMouseMove"
  >
    <span class="font-aurora-mono text-sm text-haze">{{ String(index + 1).padStart(2, '0') }}</span>

    <span class="hidden font-aurora-mono text-sm text-mist md:block">{{ item.year ?? '—' }}</span>

    <span class="flex min-w-0 flex-col gap-2">
      <span class="flex items-center gap-3 text-base font-semibold text-fog md:text-lg">
        <span class="truncate">{{ item.title }}</span>
        <span aria-hidden="true" class="aurora-work-row__arrow">→</span>
        <span class="font-aurora-mono text-[12px] text-haze md:hidden">{{ item.year ?? '' }}</span>
      </span>
      <span class="line-clamp-2 max-w-2xl text-xs leading-relaxed text-mist md:text-sm">
        {{ item.summary }}
      </span>
      <span class="flex flex-wrap gap-2 font-aurora-mono text-[12px] text-haze">
        <span v-for="category in item.categories" :key="category">{{ category }}</span>
      </span>
    </span>

    <span class="hidden flex-wrap gap-2 md:flex">
      <span
        v-for="technology in item.technologies.slice(0, 2)"
        :key="technology"
        class="rounded-[4px] border border-hairline bg-white/[0.02] px-2 py-0.5 font-aurora-mono text-[12px] text-haze"
      >
        {{ technology }}
      </span>
    </span>

    <span class="flex items-center justify-end gap-2">
      <span aria-hidden="true" :class="['h-2 w-2 rounded-full', TONE_DOT[tone]]" />
      <span :class="['text-[12px] md:text-xs', TONE_TEXT[tone]]">
        {{ item.projectStatus ?? t('common.present') }}
      </span>
    </span>

    <div
      :data-visible="previewVisible ? 'true' : 'false'"
      :style="{ left: `${position.x}px`, top: `${position.y}px` }"
      aria-hidden="true"
      class="aurora-hover-preview"
    >
      <div class="flex items-center justify-between border-b border-hairline bg-raised px-3 py-1.5">
        <div class="flex gap-1">
          <span class="h-2 w-2 rounded-full bg-terminal-red" />
          <span class="h-2 w-2 rounded-full bg-terminal-amber" />
        </div>
        <span class="font-aurora-mono text-[12px] text-haze">{{ item.slug }}.log</span>
      </div>
      <div class="space-y-1 p-4 font-aurora-mono text-[12px]">
        <div :class="TONE_TEXT[tone]">&gt; status: {{ item.projectStatus ?? '—' }}</div>
        <div class="text-mist">&gt; year: {{ item.year ?? '—' }}</div>
        <div class="text-white/40">&gt; stack: {{ item.technologies.slice(0, 3).join(' / ') || '—' }}</div>
        <div class="text-white/40">&gt; {{ item.summary.slice(0, 52) }}…</div>
        <div :class="['mt-2 h-1 w-12 animate-pulse', TONE_DOT[tone]]" />
      </div>
    </div>
  </NuxtLink>
</template>
