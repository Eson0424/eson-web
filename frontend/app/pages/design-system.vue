<script setup lang="ts">
const { t } = useI18n()

const COLORS = [
  { name: 'Void', value: '#0B0D12', varName: '--color-void' },
  { name: 'Panel', value: '#10131A', varName: '--color-panel' },
  { name: 'Raised', value: '#1A1D24', varName: '--color-raised' },
  { name: 'Fog', value: '#E8ECF1', varName: '--color-fog' },
  { name: 'Mist', value: '#A3ADBB', varName: '--color-mist' },
  { name: 'Haze', value: '#7C8796', varName: '--color-haze' },
  { name: 'Aurora Teal', value: '#5EEAD4', varName: '--color-aurora-teal' },
  { name: 'Aurora Blue', value: '#60A5FA', varName: '--color-aurora-blue' },
  { name: 'Aurora Violet', value: '#A78BFA', varName: '--color-aurora-violet' },
] as const

const SPACING = [4, 8, 12, 16, 24, 32, 48, 64] as const

const NAV_GROUPS = [
  {
    labelKey: 'designSystem.principles',
    links: [
      { id: 'principles', key: 'designSystem.principles' },
      { id: 'colors', key: 'designSystem.colors' },
      { id: 'spacing', key: 'designSystem.spacing' },
    ],
  },
  {
    labelKey: 'designSystem.components',
    links: [
      { id: 'buttons', key: 'designSystem.buttons' },
      { id: 'inputs', key: 'designSystem.inputs' },
      { id: 'cards', key: 'designSystem.cards' },
      { id: 'modal', key: 'designSystem.modal' },
    ],
  },
  {
    labelKey: 'designSystem.feedback',
    links: [
      { id: 'tooltip', key: 'designSystem.tooltip' },
      { id: 'toast', key: 'designSystem.toast' },
    ],
  },
] as const

useSeoMeta({
  title: 'ESON Design System',
  description: 'Dark Aurora design tokens and components.',
  robots: 'noindex, nofollow',
})
</script>

<template>
  <div class="aurora-wrap grid gap-12 py-14 lg:grid-cols-[240px_1fr] lg:gap-16 lg:py-20">
    <aside class="aurora-design-sidebar lg:sticky lg:top-28 lg:self-start">
      <p class="mb-6 font-aurora-mono text-[12px] uppercase tracking-[0.2em] text-aurora-teal">
        ESON / DESIGN SYSTEM · {{ t('designSystem.version') }}
      </p>

      <div v-for="group in NAV_GROUPS" :key="group.labelKey" class="mb-8">
        <p class="mb-2 font-aurora-mono text-[12px] uppercase tracking-widest text-haze">
          {{ t(group.labelKey) }}
        </p>
        <a v-for="link in group.links" :key="link.id" :href="`#${link.id}`" class="aurora-design-link">
          {{ t(link.key) }}
        </a>
      </div>

      <UiButton class="mt-2" size="sm" to="/" variant="secondary">
        {{ t('designSystem.backHome') }}
      </UiButton>
    </aside>

    <main class="min-w-0">
      <header class="mb-14">
        <h1 class="text-4xl font-bold tracking-tight text-fog md:text-5xl">{{ t('designSystem.title') }}</h1>
        <p class="mt-4 max-w-2xl leading-relaxed text-mist">{{ t('designSystem.principlesBody') }}</p>
      </header>

      <section id="principles" class="mb-16 scroll-mt-28">
        <h2 class="mb-6 border-b border-hairline pb-2 text-xl font-semibold text-fog">
          {{ t('designSystem.principles') }}
        </h2>
        <div class="grid gap-6 md:grid-cols-2">
          <article class="aurora-card">
            <p class="font-aurora-mono text-[12px] uppercase tracking-widest text-aurora-teal">01</p>
            <h3 class="mt-3 text-lg font-semibold text-fog">{{ t('designSystem.colors') }}</h3>
            <p class="mt-2 text-sm leading-relaxed text-mist">{{ t('designSystem.colorsBody') }}</p>
          </article>
          <article class="aurora-card">
            <p class="font-aurora-mono text-[12px] uppercase tracking-widest text-aurora-blue">02</p>
            <h3 class="mt-3 text-lg font-semibold text-fog">{{ t('designSystem.spacing') }}</h3>
            <p class="mt-2 text-sm leading-relaxed text-mist">{{ t('designSystem.spacingBody') }}</p>
          </article>
        </div>
      </section>

      <section id="colors" class="mb-16 scroll-mt-28">
        <h2 class="mb-6 border-b border-hairline pb-2 text-xl font-semibold text-fog">
          {{ t('designSystem.colors') }}
        </h2>
        <div class="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          <div v-for="color in COLORS" :key="color.name" class="overflow-hidden rounded-xl border border-hairline">
            <div class="h-20" :style="{ background: `var(${color.varName})` }" />
            <div class="border-t border-hairline p-3">
              <p class="text-sm font-medium text-fog">{{ color.name }}</p>
              <p class="mt-1 font-aurora-mono text-[12px] text-haze">{{ color.value }}</p>
            </div>
          </div>
        </div>
      </section>

      <section id="spacing" class="mb-16 scroll-mt-28">
        <h2 class="mb-6 border-b border-hairline pb-2 text-xl font-semibold text-fog">
          {{ t('designSystem.spacing') }}
        </h2>
        <div class="aurora-preview-box">
          <div class="space-y-3">
            <div v-for="value in SPACING" :key="value" class="flex items-center gap-4">
              <span class="w-16 font-aurora-mono text-[12px] text-haze">{{ value }}px</span>
              <span class="h-2 rounded-full bg-aurora-teal/40" :style="{ width: `${value * 3}px` }" />
            </div>
          </div>
          <p class="mt-6 border-t border-hairline pt-4 text-xs text-mist">
            72rem / 64rem content widths · 2 / 3 / 8 / 10 / 12 / 16 / 20 / 24px radii
          </p>
        </div>
      </section>

      <section id="buttons" class="mb-16 scroll-mt-28">
        <h2 class="mb-6 border-b border-hairline pb-2 text-xl font-semibold text-fog">
          {{ t('designSystem.buttons') }}
        </h2>

        <h3 class="mb-4 text-sm font-semibold uppercase tracking-widest text-haze">
          {{ t('designSystem.baseStyles') }}
        </h3>
        <div class="aurora-preview-box flex flex-wrap items-center gap-4">
          <UiButton>{{ t('designSystem.primary') }}</UiButton>
          <UiButton variant="secondary">{{ t('designSystem.secondary') }}</UiButton>
          <UiButton variant="ghost">{{ t('designSystem.ghost') }}</UiButton>
          <UiButton disabled>{{ t('designSystem.disabled') }}</UiButton>
        </div>

        <h3 class="mb-4 mt-8 text-sm font-semibold uppercase tracking-widest text-haze">
          {{ t('designSystem.sizes') }}
        </h3>
        <div class="aurora-preview-box flex flex-wrap items-end gap-4">
          <UiButton size="lg">{{ t('designSystem.primary') }} · Large</UiButton>
          <UiButton size="md">{{ t('designSystem.primary') }} · Medium</UiButton>
          <UiButton size="sm">{{ t('designSystem.primary') }} · Small</UiButton>
        </div>

        <div class="aurora-code-block mt-4">
          &lt;UiButton&gt;Primary&lt;/UiButton&gt;<br>
          &lt;UiButton variant="secondary"&gt;Secondary&lt;/UiButton&gt;<br>
          &lt;UiButton size="lg"&gt;Large&lt;/UiButton&gt;
        </div>
      </section>

      <section id="inputs" class="mb-16 scroll-mt-28">
        <h2 class="mb-6 border-b border-hairline pb-2 text-xl font-semibold text-fog">
          {{ t('designSystem.inputs') }}
        </h2>
        <div class="aurora-preview-box grid gap-4 md:grid-cols-2">
          <input class="aurora-input" placeholder="name@example.com" type="email">
          <input aria-invalid="true" class="aurora-input" placeholder="Invalid state" type="text">
          <textarea class="aurora-textarea md:col-span-2" placeholder="Message" rows="4" />
        </div>
      </section>

      <section id="cards" class="mb-16 scroll-mt-28">
        <h2 class="mb-6 border-b border-hairline pb-2 text-xl font-semibold text-fog">
          {{ t('designSystem.cards') }}
        </h2>
        <div class="grid gap-4 md:grid-cols-2">
          <article class="aurora-card">
            <p class="font-aurora-mono text-[12px] uppercase tracking-widest text-haze">01</p>
            <h3 class="mt-3 text-lg font-semibold text-fog">Project card</h3>
            <p class="mt-2 text-sm leading-relaxed text-mist">
              Surface, hairline and one accent. Hover only adds a border tint.
            </p>
            <div class="mt-4 flex gap-2">
              <span class="aurora-chip">Nuxt</span>
              <span class="aurora-chip">TypeScript</span>
            </div>
          </article>
          <article class="aurora-card border-aurora-teal/25">
            <p class="font-aurora-mono text-[12px] uppercase tracking-widest text-aurora-teal">02</p>
            <h3 class="mt-3 text-lg font-semibold text-fog">Emphasised card</h3>
            <p class="mt-2 text-sm leading-relaxed text-mist">
              Aurora border is reserved for the current item or direct emphasis.
            </p>
          </article>
        </div>
      </section>

      <section id="modal" class="mb-16 scroll-mt-28">
        <h2 class="mb-6 border-b border-hairline pb-2 text-xl font-semibold text-fog">
          {{ t('designSystem.modal') }}
        </h2>
        <div class="aurora-preview-box">
          <div class="mx-auto max-w-md rounded-2xl border border-hairline bg-panel p-6">
            <h3 class="text-lg font-semibold text-fog">Dialog title</h3>
            <p class="mt-2 text-sm leading-relaxed text-mist">
              Dialogs use the panel surface, a hairline border and a visible close action.
            </p>
            <div class="mt-6 flex justify-end gap-3">
              <UiButton size="sm" variant="secondary">Cancel</UiButton>
              <UiButton size="sm">Confirm</UiButton>
            </div>
          </div>
          <p class="mt-4 text-center font-aurora-mono text-[12px] uppercase tracking-widest text-haze">
            {{ t('designSystem.preview') }}
          </p>
        </div>
      </section>

      <section id="tooltip" class="mb-16 scroll-mt-28">
        <h2 class="mb-6 border-b border-hairline pb-2 text-xl font-semibold text-fog">
          {{ t('designSystem.tooltip') }}
        </h2>
        <div class="aurora-preview-box flex items-center gap-4">
          <span class="relative inline-block">
            <span class="aurora-chip">Hover target</span>
            <span class="absolute left-0 top-full mt-3 whitespace-nowrap rounded-lg border border-hairline bg-raised px-3 py-2 text-xs text-fog shadow-xl">
              Tooltip text
            </span>
          </span>
        </div>
      </section>

      <section id="toast" class="mb-16 scroll-mt-28">
        <h2 class="mb-6 border-b border-hairline pb-2 text-xl font-semibold text-fog">
          {{ t('designSystem.toast') }}
        </h2>
        <div class="aurora-preview-box">
          <div class="flex items-center gap-3 rounded-xl border border-aurora-teal/25 bg-aurora-teal/10 px-4 py-3">
            <span aria-hidden="true" class="font-aurora-mono text-aurora-teal">✓</span>
            <p class="text-sm text-fog">Changes saved.</p>
          </div>
          <div class="mt-3 flex items-center gap-3 rounded-xl border border-terminal-red/25 bg-terminal-red/10 px-4 py-3">
            <span aria-hidden="true" class="font-aurora-mono text-terminal-red">!</span>
            <p class="text-sm text-fog">Something went wrong.</p>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>
