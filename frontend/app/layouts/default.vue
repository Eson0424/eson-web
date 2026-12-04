<script setup lang="ts">
useHead({
  htmlAttrs: { class: 'aurora-html' },
  bodyAttrs: { class: 'aurora-body' },
})

const { t } = useI18n()
</script>

<template>
  <div id="top" class="aurora-site">
    <a class="aurora-skip-link" href="#main">{{ t('a11y.skipToContent') }}</a>

    <AuroraBackdrop />
    <SiteHeader />

    <main id="main" class="relative z-10 flex-1" tabindex="-1">
      <slot />
    </main>

    <SiteFooter />
  </div>
</template>
