<script setup lang="ts">
import { ICP_BEIAN_LINK, SECURITY_BEIAN_ICON, resolveSecurityBeianLink } from '~/utils/filing'

const { t } = useI18n()
const runtimeConfig = useRuntimeConfig()
const generated = useGeneratedContent()
const brand = computed(() => generated.value.home.hero.brand)
const icpBeian = computed(() => (runtimeConfig.public.icpBeian ?? '').trim())
const securityBeian = computed(() => (runtimeConfig.public.securityBeian ?? '').trim())
const securityBeianLink = computed(() => resolveSecurityBeianLink(securityBeian.value))
</script>

<template>
  <footer class="site-footer">
    <div class="site-wrap site-footer__inner">
      <NuxtLink :aria-label="t('nav.home')" class="site-footer__brand" to="/">{{ brand }}</NuxtLink>
      <p class="site-footer__note">{{ t('portfolio.footer.note') }}</p>
      <nav :aria-label="t('footer.navLabel')" class="site-footer__links">
        <NuxtLink to="/work">{{ t('nav.work') }}</NuxtLink>
        <NuxtLink to="/about">{{ t('nav.about') }}</NuxtLink>
        <NuxtLink to="/lab">{{ t('nav.lab') }}</NuxtLink>
        <NuxtLink to="/contact">{{ t('nav.contact') }}</NuxtLink>
      </nav>
      <a class="site-footer__to-top" href="#top">{{ t('portfolio.footer.backToTop') }}</a>
    </div>
    <div v-if="icpBeian || securityBeian" class="site-wrap site-footer__legal">
      <a v-if="icpBeian" :href="ICP_BEIAN_LINK" rel="noopener noreferrer" target="_blank">{{ icpBeian }}</a>
      <a v-if="securityBeian" :href="securityBeianLink" rel="noopener noreferrer" target="_blank">
        <img :src="SECURITY_BEIAN_ICON" alt="" aria-hidden="true" height="20" width="20">
        <span>{{ securityBeian }}</span>
      </a>
    </div>
  </footer>
</template>
