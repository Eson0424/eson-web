<script setup lang="ts">
import { NuxtLink } from '#components'
import type { RouteLocationRaw } from 'vue-router'

const {
  variant = 'primary',
  size = 'md',
  shape = 'rounded',
  to,
  href,
  type = 'button',
  disabled = false,
  loading = false,
  block = false,
  external = false,
} = defineProps<{
  variant?: 'primary' | 'secondary' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  shape?: 'rounded' | 'pill'
  to?: RouteLocationRaw
  href?: string
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
  loading?: boolean
  block?: boolean
  external?: boolean
}>()

const VARIANT_CLASSES = {
  primary: 'bg-fog text-void hover:bg-white',
  secondary: 'border border-hairline text-fog hover:bg-white/5',
  ghost: 'text-mist hover:bg-white/5 hover:text-fog',
} as const

const SIZE_CLASSES = {
  sm: 'min-h-9 px-4 text-xs',
  md: 'min-h-11 px-5 text-sm',
  lg: 'min-h-14 px-7 text-base',
} as const

const isInactive = computed(() => disabled || loading)
const isButton = computed(() => !to && !href)

const tag = computed(() => {
  if (to && !isInactive.value) return NuxtLink
  return href ? 'a' : 'button'
})

const classes = computed(() => [
  'inline-flex items-center justify-center gap-2 font-semibold transition-all duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50',
  shape === 'pill' ? 'rounded-full' : 'rounded-[10px]',
  VARIANT_CLASSES[variant],
  SIZE_CLASSES[size],
  block && 'w-full',
])

const rootRef = useTemplateRef<HTMLElement>('root')

defineExpose({
  focus: () => {
    const element = rootRef.value as (HTMLElement & { $el?: HTMLElement }) | null

    if (typeof element?.focus === 'function') {
      element.focus()
      return
    }

    element?.$el?.focus()
  },
})
</script>

<template>
  <component
    :is="tag"
    ref="root"
    :aria-busy="loading ? 'true' : undefined"
    :aria-disabled="isInactive ? 'true' : undefined"
    :class="classes"
    :disabled="isButton && isInactive ? true : undefined"
    :href="!to && href ? href : undefined"
    :rel="external ? 'noopener noreferrer' : undefined"
    :target="external ? '_blank' : undefined"
    :to="to"
    :type="isButton ? type : undefined"
  >
    <span
      v-if="loading"
      aria-hidden="true"
      class="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent motion-reduce:animate-none"
    />
    <slot name="leading" />
    <span :class="loading && 'opacity-75'"><slot /></span>
    <slot name="trailing" />
  </component>
</template>
