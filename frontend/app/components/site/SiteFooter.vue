<script setup lang="ts">
const {
  title,
  text,
  actionLabel,
  actionTo = '/contact',
  showCta = true,
} = defineProps<{
  title?: string
  text?: string
  actionLabel?: string
  actionTo?: string
  showCta?: boolean
}>()

const { t } = useI18n()
const runtimeConfig = useRuntimeConfig()
const generated = useGeneratedContent()

const brand = computed(() => generated.value.home.hero.brand)
const ctaTitle = computed(() => title ?? t('footer.ctaTitle'))
const ctaText = computed(() => text ?? t('footer.ctaText'))
const ctaLabel = computed(() => actionLabel ?? t('footer.ctaAction'))
const year = computed(() => new Date().getFullYear())

const icpBeian = computed(() => (runtimeConfig.public.icpBeian ?? '').trim())
const securityBeian = computed(() => (runtimeConfig.public.securityBeian ?? '').trim())
const securityBeianLink = computed(() => resolveSecurityBeianLink(securityBeian.value))

const FOOTER_LINKS = [
  { key: 'work', to: '/work' },
  { key: 'about', to: '/about' },
  { key: 'lab', to: '/lab' },
  { key: 'writing', to: '/writing' },
  { key: 'contact', to: '/contact' },
] as const
</script>

<template>
  <footer class="aurora-footer relative z-10">
    <div class="aurora-wrap">
      <div v-if="showCta" class="aurora-footer__cta">
        <p class="aurora-footer__title">
          {{ ctaTitle }}
          <strong>{{ ctaText }}</strong>
        </p>
        <UiButton :to="actionTo" shape="pill" size="lg">
          {{ ctaLabel }}
          <span aria-hidden="true">↗</span>
        </UiButton>
      </div>

      <div class="aurora-footer__bottom">
        <NuxtLink :aria-label="t('nav.home')" class="aurora-footer__brand" to="/">
          {{ brand }} — PORTFOLIO
        </NuxtLink>

        <nav :aria-label="t('footer.navLabel')" class="aurora-footer__links">
          <NuxtLink v-for="link in FOOTER_LINKS" :key="link.to" :to="link.to">
            {{ t(`nav.${link.key}`) }}
          </NuxtLink>
        </nav>

        <span class="font-aurora-mono text-[12px] uppercase tracking-[0.16em]">
          {{ t('footer.copyright', { year }) }}
        </span>

        <a class="inline-flex min-h-11 items-center font-aurora-mono text-[12px] uppercase tracking-[0.16em] text-haze transition-colors hover:text-fog" href="#top">
          {{ t('footer.backToTop') }} ↑
        </a>
      </div>

      <div v-if="icpBeian || securityBeian" class="aurora-footer__legal">
        <a v-if="icpBeian" :href="ICP_BEIAN_LINK" rel="noopener noreferrer" target="_blank">{{ icpBeian }}</a>
        <a v-if="securityBeian" :href="securityBeianLink" rel="noopener noreferrer" target="_blank">
          <img :src="SECURITY_BEIAN_ICON" alt="" aria-hidden="true" height="20" width="20">
          <span>{{ securityBeian }}</span>
        </a>
      </div>

    </div>
  </footer>
</template>
