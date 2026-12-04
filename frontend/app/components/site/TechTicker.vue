<script setup lang="ts">
const { words } = defineProps<{
  words: string[]
}>()

const POSITIONS = [
  { top: '-4%', left: '4%', size: 'clamp(40px, 5vw, 76px)', outline: true },
  { top: '14%', left: '62%', size: 'clamp(30px, 3.6vw, 54px)', outline: false },
  { top: '32%', left: '18%', size: 'clamp(30px, 3.6vw, 54px)', outline: true },
  { top: '46%', left: '72%', size: 'clamp(26px, 3vw, 42px)', outline: false },
  { top: '60%', left: '8%', size: 'clamp(26px, 3vw, 42px)', outline: true },
  { top: '72%', left: '52%', size: 'clamp(48px, 6vw, 92px)', outline: false },
  { top: '86%', left: '22%', size: 'clamp(40px, 5vw, 76px)', outline: true },
  { top: '94%', left: '70%', size: 'clamp(40px, 5vw, 76px)', outline: false },
] as const

const visibleWords = computed(() => words.slice(0, POSITIONS.length))
const stage = useTemplateRef<HTMLElement>('stage')
let frame = 0
let resizeHandler: (() => void) | null = null

onMounted(() => {
  const element = stage.value
  if (!element) return

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduced) return

  const nodes = Array.from(element.querySelectorAll<HTMLElement>('.aurora-drift-word'))
  if (nodes.length === 0) return

  const items = nodes.map((node, index) => {
    const speed = 10 + (index % 5) * 3
    const angle = (index * 0.9) % (Math.PI * 2)
    return {
      node,
      x: (index * 137) % Math.max(window.innerWidth, 1),
      y: (index * 83) % Math.max(window.innerHeight, 1),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      rot: -2 + (index % 5),
    }
  })

  nodes.forEach((node) => {
    node.style.opacity = '1'
  })

  let last = performance.now()

  const tick = (now: number) => {
    const delta = Math.min((now - last) / 1000, 0.05)
    last = now

    for (const item of items) {
      item.x += item.vx * delta
      item.y += item.vy * delta

      if (item.x < -160) item.x = window.innerWidth + 80
      if (item.x > window.innerWidth + 160) item.x = -80
      if (item.y < -80) item.y = window.innerHeight + 80
      if (item.y > window.innerHeight + 80) item.y = -80

      item.node.style.transform = `translate3d(${item.x}px, ${item.y}px, 0) rotate(${item.rot}deg)`
    }

    frame = requestAnimationFrame(tick)
  }

  frame = requestAnimationFrame(tick)

  resizeHandler = () => {
    for (const item of items) {
      item.x = Math.min(item.x, window.innerWidth)
      item.y = Math.min(item.y, window.innerHeight)
    }
  }
  window.addEventListener('resize', resizeHandler)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  if (resizeHandler) window.removeEventListener('resize', resizeHandler)
})
</script>

<template>
  <div ref="stage" aria-hidden="true" class="aurora-ticker">
    <span
      v-for="(word, index) in visibleWords"
      :key="`${word}-${index}`"
      :class="['aurora-drift-word', POSITIONS[index]?.outline && 'aurora-drift-word--outline']"
      :style="{ left: POSITIONS[index]?.left, top: POSITIONS[index]?.top, fontSize: POSITIONS[index]?.size }"
    >
      {{ word }}
    </span>
  </div>
</template>
