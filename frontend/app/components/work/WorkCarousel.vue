<script setup lang="ts">
import type { WorkSummary } from '~/types/content'

const {
  items,
  title,
  eyebrow,
} = defineProps<{
  items: WorkSummary[]
  title?: string
  eyebrow?: string
}>()

const { t } = useI18n()
const viewport = useTemplateRef<HTMLElement>('viewport')
const activeIndex = ref(0)
const total = computed(() => items.length)

function scrollTo(index: number) {
  const element = viewport.value
  if (!element) return

  const clamped = Math.max(0, Math.min(index, total.value - 1))
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  element.scrollTo({
    left: clamped * element.clientWidth,
    behavior: reduced ? 'auto' : 'smooth',
  })
}

function goPrevious() {
  scrollTo(activeIndex.value - 1)
}

function goNext() {
  scrollTo(activeIndex.value + 1)
}

function handleScroll() {
  const element = viewport.value
  if (!element || element.clientWidth === 0) return

  activeIndex.value = Math.max(
    0,
    Math.min(Math.round(element.scrollLeft / element.clientWidth), total.value - 1),
  )
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowLeft') {
    event.preventDefault()
    goPrevious()
  } else if (event.key === 'ArrowRight') {
    event.preventDefault()
    goNext()
  }
}
</script>

<template>
  <section v-if="items.length" :aria-label="t('home.carouselLabel')">
    <div class="mb-8 flex items-end justify-between gap-6">
      <div>
        <p v-if="eyebrow" class="mb-2 font-aurora-mono text-[12px] uppercase tracking-[0.2em] text-haze">
          {{ eyebrow }}
        </p>
        <h2 class="text-2xl font-semibold text-fog">{{ title ?? t('home.featuredTitle') }}</h2>
      </div>
      <div class="flex items-center gap-3">
        <button
          :aria-label="t('home.prevSlide')"
          :disabled="activeIndex === 0"
          class="aurora-carousel__control disabled:opacity-40"
          type="button"
          @click="goPrevious"
        >
          <svg aria-hidden="true" fill="none" height="18" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="18">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <button
          :aria-label="t('home.nextSlide')"
          :disabled="activeIndex >= total - 1"
          class="aurora-carousel__control disabled:opacity-40"
          type="button"
          @click="goNext"
        >
          <svg aria-hidden="true" fill="none" height="18" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="18">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
      </div>
    </div>

    <div
      ref="viewport"
      :aria-label="t('home.carouselLabel')"
      aria-roledescription="carousel"
      class="aurora-carousel__viewport"
      role="region"
      tabindex="0"
      @keydown="handleKeydown"
      @scroll.passive="handleScroll"
    >
      <div
        v-for="(item, index) in items"
        :key="item.id"
        :aria-label="t('a11y.slideLabel', { index: index + 1, total })"
        aria-roledescription="slide"
        class="aurora-carousel__slide"
        role="group"
      >
        <slot :index="index" :item="item" />
      </div>
    </div>

    <div class="mt-8 flex items-center justify-center gap-3">
      <button
        v-for="(item, index) in items"
        :key="item.id"
        :aria-current="activeIndex === index ? 'true' : 'false'"
        :aria-label="t('home.goToSlide', { index: index + 1 })"
        class="aurora-carousel__dot"
        type="button"
        @click="scrollTo(index)"
      />
    </div>

    <p aria-live="polite" class="sr-only">
      {{ t('a11y.slideLabel', { index: activeIndex + 1, total }) }}
    </p>
  </section>
</template>
