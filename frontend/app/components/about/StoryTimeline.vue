<script setup lang="ts">
import type { ExperienceSummary } from '~/types/experience'
import { formatYearMonthOrDash } from '~/utils/date-display'

const { items } = defineProps<{
  items: ExperienceSummary[]
}>()

const { t } = useI18n()

const DOT_CLASSES = ['', 'aurora-timeline__dot--blue', 'aurora-timeline__dot--violet'] as const
const PERIOD_CLASSES = ['text-aurora-teal', 'text-aurora-blue', 'text-aurora-violet'] as const

function period(item: ExperienceSummary): string {
  return item.period ?? formatYearMonthOrDash(item.startDate)
}
</script>

<template>
  <div class="aurora-timeline">
    <article v-for="(item, index) in items" :key="item.id" class="aurora-timeline__item">
      <span
        aria-hidden="true"
        :class="['aurora-timeline__dot', DOT_CLASSES[index % DOT_CLASSES.length]]"
      />

      <p :class="['font-aurora-mono text-sm', PERIOD_CLASSES[index % PERIOD_CLASSES.length]]">
        {{ period(item) }}
      </p>

      <div class="mt-4 flex flex-wrap items-center gap-3">
        <h3 class="text-2xl font-bold text-fog">{{ item.title }}</h3>
        <span
          v-if="item.employmentType === 'OTHER'"
          class="rounded-full border border-hairline px-3 py-1 text-xs text-haze"
        >
          {{ t('experience.education') }}
        </span>
      </div>

      <p v-if="item.organization" class="mt-1 text-sm text-mist">{{ item.organization }}</p>
      <p class="mt-4 text-base leading-relaxed text-mist">{{ item.summary }}</p>

      <div v-if="item.technologies.length" class="mt-4 flex flex-wrap gap-2">
        <span v-for="technology in item.technologies" :key="technology" class="aurora-chip">
          {{ technology }}
        </span>
      </div>
    </article>
  </div>
</template>
