<script setup lang="ts">
const COLORS = [
  { name: 'Mineral Mist', hex: '#F2F4F1', sample: 'var(--site-bg)' },
  { name: 'Clear White', hex: '#FAFBF8', sample: 'var(--site-surface)' },
  { name: 'Deep Graphite', hex: '#1E2B2D', sample: 'var(--site-ink)' },
  { name: 'Slate Green', hex: '#536263', sample: 'var(--site-muted)' },
  { name: 'Quiet Rule', hex: '#D7DEDA', sample: 'var(--site-line)' },
  { name: 'Signal Rust', hex: '#B34732', sample: 'var(--site-accent)' },
] as const

const TYPE = [
  { name: 'Display / English', stack: 'IBM Plex Sans', sample: 'Real work, built to run.' },
  { name: 'Display / Chinese', stack: 'Noto Sans SC', sample: '从真实问题出发，推进到运行。' },
  { name: 'Body', stack: 'Noto Sans SC / IBM Plex Sans', sample: 'Clear, readable descriptions at 16px.' },
  { name: 'Labels', stack: 'IBM Plex Mono', sample: '01 / WORK / 2026' },
] as const

useSeoMeta({
  title: 'ESON design system',
  description: 'Visual tokens from the latest ESON Penpot site design.',
  robots: 'noindex, nofollow',
})
</script>

<template>
  <div class="site-wrap site-design-system">
    <header class="site-page-head site-page-head--wide">
      <p class="site-kicker">PENPOT / 01 · SITE UI · NATIVE FRAMES</p>
      <h1 class="site-heading">Visual direction &amp; tokens</h1>
      <p class="site-page-head__lede">Mineral neutrals and restrained rust accents. Typography and layout follow the current native frame system.</p>
    </header>

    <section>
      <p class="site-section-label">01 / COLOR</p>
      <div class="site-token-grid">
        <article v-for="color in COLORS" :key="color.name" class="site-token-chip">
          <div class="site-token-chip__swatch" :style="{ background: color.sample }" />
          <p class="site-token-chip__copy">{{ color.name }}<br><span>{{ color.hex }}</span></p>
        </article>
      </div>
    </section>

    <section>
      <p class="site-section-label">02 / TYPOGRAPHY</p>
      <div class="site-type-list">
        <article v-for="item in TYPE" :key="item.name" class="site-type-row">
          <p class="site-section-label">{{ item.name }}</p>
          <div><p>{{ item.sample }}</p><span>{{ item.stack }}</span></div>
        </article>
      </div>
    </section>

    <section class="site-token-layout">
      <div>
        <p class="site-section-label">03 / GRID</p>
        <p class="site-copy mt-4">12 columns · 8px spacing base · 1280px content width</p>
      </div>
      <div>
        <p class="site-section-label">04 / BREAKPOINTS</p>
        <p class="site-copy mt-4">1440px · 1024px · 768px · 390px</p>
      </div>
      <div>
        <p class="site-section-label">05 / ACCESSIBILITY</p>
        <p class="site-copy mt-4">Visible focus · 44px target minimum · reduced motion</p>
      </div>
    </section>
  </div>
</template>
