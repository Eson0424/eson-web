<script setup lang="ts">
import { NuxtLink } from '#components'
import type { RouteLocationRaw } from 'vue-router'

const {
  variant = 'secondary',
  size = 'md',
  to,
  href,
  type = 'button',
  disabled = false,
  loading = false,
  block = false,
  external = false,
} = defineProps<{
  variant?: 'primary' | 'secondary' | 'ghost' | 'text'
  size?: 'sm' | 'md' | 'lg'
  /** 内部路由链接 */
  to?: RouteLocationRaw
  /** 外部链接 */
  href?: string
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
  loading?: boolean
  block?: boolean
  external?: boolean
}>()

const VARIANT_CLASSES = {
  primary: 'site-button--primary',
  secondary: 'site-button--secondary',
  ghost: 'site-button--ghost',
  text: 'site-button--text',
} as const

const SIZE_CLASSES = {
  sm: 'site-button--sm',
  md: 'site-button--md',
  lg: 'site-button--lg',
} as const

const isInactive = computed(() => disabled || loading)
const isButton = computed(() => !to && !href)

const buttonClasses = computed(() =>
  cn(
    'site-button group/button',
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    variant === 'text' && 'px-0',
    block && 'w-full',
    isInactive.value && 'pointer-events-none opacity-70',
  ),
)

const tag = computed(() => {
  if (to && !isInactive.value) {
    return NuxtLink
  }

  return href ? 'a' : 'button'
})

// 对话框等场景需要把焦点交给按钮本身：对外暴露 focus()，避免调用方拿到组件实例后直接调用 DOM 方法。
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
    :class="buttonClasses"
    :disabled="isButton && isInactive ? true : undefined"
    :href="!to && href ? href : undefined"
    :rel="external ? 'noopener noreferrer' : undefined"
    :target="external ? '_blank' : undefined"
    :to="to"
    :type="isButton ? type : undefined"
  >
    <slot name="leading" />
    <span :class="cn('inline-flex items-center', loading && 'opacity-70')"><slot /></span>
    <slot name="trailing">
      <AppIcon v-if="variant === 'text' && !loading" decorative size="sm">
        <span class="transition-transform duration-150 group-hover/button:translate-x-1">→</span>
      </AppIcon>
    </slot>
  </component>
</template>
