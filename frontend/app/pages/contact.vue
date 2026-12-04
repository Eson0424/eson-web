<script setup lang="ts">
const { t, locale } = useI18n()
const { content, fields } = useContactContent()
const runtimeConfig = useRuntimeConfig()
const dialog = useTemplateRef<HTMLDialogElement>('contactDialog')
const selectedSubject = ref('')
const selectedPath = ref<'project' | 'career'>('project')
const isDialogOpen = ref(false)
const dialogTitle = computed(() => t(selectedPath.value === 'project'
  ? 'portfolio.contact.dialogProjectTitle'
  : 'portfolio.contact.dialogCareerTitle'))
const canonicalUrl = computed(() => new URL('/contact', runtimeConfig.public.siteUrl).toString())
const title = computed(() => `${t('portfolio.contact.title')} — ESON`)

function openContactForm(path: 'project' | 'career') {
  selectedPath.value = path
  selectedSubject.value = t(path === 'project' ? 'portfolio.contact.projectTitle' : 'portfolio.contact.careerTitle')
  isDialogOpen.value = true
  nextTick(() => dialog.value?.showModal())
}

function closeContactForm() {
  dialog.value?.close()
  isDialogOpen.value = false
}

function handleDialogClick(event: MouseEvent) {
  if (event.target === dialog.value) closeContactForm()
}

useSeoMeta({
  title: () => title.value,
  description: () => t('portfolio.contact.lede'),
  ogTitle: () => title.value,
  ogDescription: () => t('portfolio.contact.lede'),
  ogType: 'website',
  ogUrl: () => canonicalUrl.value,
  twitterCard: 'summary_large_image',
  twitterTitle: () => title.value,
  twitterDescription: () => t('portfolio.contact.lede'),
})

useHead(() => ({
  link: [{ href: canonicalUrl.value, rel: 'canonical' }],
  htmlAttrs: { lang: locale.value },
}))
</script>

<template>
  <div class="site-wrap">
    <header class="site-contact-head">
      <p class="site-kicker">{{ t('portfolio.contact.kicker') }}</p>
      <h1 class="site-heading">{{ t('portfolio.contact.title') }}</h1>
      <p class="site-copy">{{ t('portfolio.contact.lede') }}</p>
    </header>

    <section class="site-contact-paths" :aria-label="t('portfolio.contact.kicker')">
      <article class="site-contact-path">
        <div>
          <p class="site-kicker">{{ t('portfolio.contact.projectEyebrow') }}</p>
          <h2>{{ t('portfolio.contact.projectTitle') }}</h2>
          <p>{{ t('portfolio.contact.projectCopy') }}</p>
        </div>
        <button class="site-button site-button--primary" type="button" @click="openContactForm('project')">
          {{ t('portfolio.contact.projectAction') }} <span aria-hidden="true" class="site-button__arrow">↗</span>
        </button>
      </article>
      <article class="site-contact-path site-contact-path--dark">
        <div>
          <p class="site-delivery__label">{{ t('portfolio.contact.careerEyebrow') }}</p>
          <h2>{{ t('portfolio.contact.careerTitle') }}</h2>
          <p>{{ t('portfolio.contact.careerCopy') }}</p>
        </div>
        <button class="site-button site-button--primary" type="button" @click="openContactForm('career')">
          {{ t('portfolio.contact.careerAction') }} <span aria-hidden="true" class="site-button__arrow">↗</span>
        </button>
      </article>
    </section>

    <section class="site-contact-notes">
      <p class="site-kicker">{{ t('portfolio.contact.notes') }}</p>
      <p>{{ t('portfolio.contact.notesCopy') }}</p>
    </section>

    <p class="site-contact-close">{{ t('portfolio.contact.closing') }}</p>

    <dialog ref="contactDialog" class="site-contact-dialog" @click="handleDialogClick" @close="isDialogOpen = false">
      <div class="site-contact-dialog__inner">
        <header class="site-contact-dialog__head">
          <div>
            <p class="site-kicker">{{ t('portfolio.contact.kicker') }}</p>
            <h2>{{ dialogTitle }}</h2>
            <p class="site-copy-small mt-2">{{ t('portfolio.contact.dialogDescription') }}</p>
          </div>
          <button class="site-contact-dialog__close" type="button" @click="closeContactForm">
            {{ t('portfolio.contact.dialogClose') }} <span aria-hidden="true">×</span>
          </button>
        </header>
        <ContactForm
          v-if="isDialogOpen"
          :fields="fields"
          :initial-subject="selectedSubject"
          :integration-note="content.integrationNote"
          :submit-label="content.form.submitLabel"
        />
      </div>
    </dialog>
  </div>
</template>
