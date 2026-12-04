<script setup lang="ts">
definePageMeta({ layout: false, middleware: 'admin-auth' })

const { t } = useI18n()
const auth = useAuthStore()

const email = ref('')
const password = ref('')
const status = ref<'idle' | 'submitting' | 'error'>('idle')
const errorMessage = ref<string | null>(null)

useSeoMeta({
  title: () => `${t('admin.login.title')} — ESON`,
  robots: 'noindex, nofollow',
})

async function handleSubmit() {
  if (!email.value.trim() || !password.value) {
    status.value = 'error'
    errorMessage.value = t('admin.login.required')
    return
  }

  status.value = 'submitting'
  errorMessage.value = null

  const success = await auth.login(email.value.trim(), password.value)

  if (!success) {
    status.value = 'error'
    errorMessage.value =
      auth.errorCode === 'INVALID_CREDENTIALS' ? t('admin.login.invalid') : t('admin.login.unavailable')
    return
  }

  status.value = 'idle'
  await navigateTo('/admin')
}
</script>

<template>
  <main class="surface-paper grid min-h-dvh bg-background text-ink desktop:grid-cols-12">
    <section class="flex flex-col justify-between border-b border-line px-6 py-10 desktop:col-span-8 desktop:border-b-0 desktop:border-r desktop:p-14">
      <div class="flex items-center justify-between border-t border-line pt-4">
        <p class="type-small font-semibold tracking-[0.16em]">ESON</p>
        <p class="type-meta text-accent">Admin / private</p>
      </div>

      <div class="max-w-[680px] py-16">
        <p class="type-meta text-accent">PRIVATE OPERATIONS</p>
        <p class="type-h1 mt-6">FOR A LIVING SYSTEM.</p>
        <p class="type-small mt-8 max-w-[48ch] text-ink-secondary">{{ t('admin.login.lede') }}</p>
      </div>

      <AppLink class="type-small w-fit" to="/">{{ t('admin.login.backToSite') }}</AppLink>
    </section>

    <section class="flex items-center px-6 py-12 desktop:col-span-4 desktop:px-12">
      <div class="flex w-full max-w-[340px] flex-col gap-10">
        <div class="flex flex-col gap-3">
          <h1 class="type-h2">{{ t('admin.login.title') }}</h1>
          <p class="type-small text-ink-secondary">{{ t('admin.login.lede') }}</p>
        </div>

        <form class="flex flex-col gap-7" novalidate @submit.prevent="handleSubmit">
          <div class="flex flex-col gap-2">
            <label class="type-meta text-accent" for="admin-email">{{ t('admin.login.email') }}</label>
            <input
              id="admin-email"
              v-model="email"
              autocomplete="username"
              class="form-field min-h-14 w-full px-4 py-3"
              name="email"
              required
              type="email"
            >
          </div>

          <div class="flex flex-col gap-2">
            <label class="type-meta text-accent" for="admin-password">{{ t('admin.login.password') }}</label>
            <input
              id="admin-password"
              v-model="password"
              autocomplete="current-password"
              class="form-field min-h-14 w-full px-4 py-3"
              name="password"
              required
              type="password"
            >
          </div>

          <p v-if="errorMessage" class="type-small text-status-busy" role="alert">
            <span aria-hidden="true" class="mr-2">!</span>{{ errorMessage }}
          </p>

          <AppButton :disabled="status === 'submitting'" type="submit" variant="primary">
            {{ status === 'submitting' ? t('admin.login.submitting') : t('admin.login.submit') }} →
          </AppButton>
        </form>

        <p class="type-meta border-t border-line pt-4 text-ink-muted">NOINDEX / SECURE / ADMIN ONLY</p>
      </div>
    </section>
  </main>
</template>
