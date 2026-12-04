import type { MaybeRefOrGetter } from 'vue'

export function useCountUp(target: MaybeRefOrGetter<number>, duration = 600) {
  const display = ref(toValue(target))

  onMounted(() => {
    const finalValue = toValue(target)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reduced) {
      display.value = finalValue
      return
    }

    display.value = 0
    const startedAt = performance.now()
    const tick = (now: number) => {
      const progress = Math.min((now - startedAt) / duration, 1)
      display.value = Math.round(finalValue * progress)

      if (progress < 1) requestAnimationFrame(tick)
    }

    requestAnimationFrame(tick)
  })

  return display
}
