<script setup lang="ts">
definePageMeta({ layout: false, middleware: 'admin-auth' })

const { t } = useI18n()
const auth = useAuthStore()

const email = ref('')
const password = ref('')
const showPassword = ref(false)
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
  <main class="admin-shell relative grid min-h-dvh place-items-center overflow-hidden bg-[#040506] px-4 py-10">
    <div
      aria-hidden="true"
      class="pointer-events-none absolute inset-0 opacity-40"
      style="
        background-image:
          linear-gradient(rgba(23, 31, 37, .36) 1px, transparent 1px),
          linear-gradient(90deg, rgba(23, 31, 37, .36) 1px, transparent 1px);
        background-size: 8.3333% 100%, 100% 120px;
      "
    />
    <div
      aria-hidden="true"
      class="pointer-events-none absolute inset-y-0 left-[33.333%] border-l border-[#121820]/60"
    />
    <div
      aria-hidden="true"
      class="pointer-events-none absolute inset-y-0 right-[33.333%] border-l border-[#121820]/60"
    />
    <span
      aria-hidden="true"
      class="pointer-events-none absolute left-3 top-1 font-sans text-[clamp(76px,10vw,160px)] font-semibold tracking-[-.08em] text-[#0b1716]/55"
    >
      LOGIN
    </span>
    <span
      aria-hidden="true"
      class="pointer-events-none absolute bottom-0 right-4 font-sans text-[clamp(76px,10vw,160px)] font-semibold tracking-[-.08em] text-[#0e1014]/60"
    >
      ADMIN
    </span>

    <section class="relative z-10 w-full max-w-[362px]">
      <div class="overflow-hidden rounded-[13px] border border-[#252a31] bg-[#080a0e] shadow-[0_30px_100px_rgba(0,0,0,.65)]">
        <div class="relative flex h-7 items-center border-b border-[#171b21] bg-[#0a0c10] px-3">
          <div class="flex gap-1.5" aria-hidden="true">
            <span class="size-1.5 rounded-full bg-[#d16369]" />
            <span class="size-1.5 rounded-full bg-[#d3b55f]" />
            <span class="size-1.5 rounded-full bg-[#57b293]" />
          </div>
          <p class="absolute left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[6px] tracking-[.1em] text-[#555d67]">
            ESONPORTFOLIO://ADMIN · SECURE
          </p>
        </div>

        <div class="px-8 pb-8 pt-9">
          <div class="flex items-center justify-center gap-3">
            <span class="admin-brand-mark !h-8 !w-7 !rounded-[6px] !text-xl">E</span>
            <span class="text-xl font-semibold tracking-[.04em] text-white">ESON</span>
          </div>
          <p class="mt-3 text-center font-mono text-[8px] tracking-[.22em] text-[#4be4c4]">
            ADMIN CONSOLE · 管理后台
          </p>
          <h1 class="mt-2 text-center text-[27px] font-semibold tracking-[-.03em] text-white">
            {{ t('admin.login.title') }}
          </h1>

          <form class="mt-7 flex flex-col gap-4" novalidate @submit.prevent="handleSubmit">
            <label class="flex flex-col gap-2">
              <span class="flex items-center justify-between font-mono text-[9px] tracking-[.08em] text-[#b8bdc3]">
                <span>{{ t('admin.login.email') }}</span>
                <span class="text-[#4e555f]">[id]</span>
              </span>
              <input
                v-model="email"
                aria-label="Administrator email"
                autocomplete="username"
                class="h-10 w-full rounded border bg-[#07090c] px-3 text-[12px] text-white outline-none transition-colors placeholder:text-[#4e555e] focus:border-[#4be4c4]"
                :class="status === 'error' && !email.trim() ? 'border-[#b9575f]' : 'border-[#284c47]'"
                name="email"
                placeholder="admin@esonji.cn"
                required
                type="email"
              >
            </label>

            <label class="flex flex-col gap-2">
              <span class="flex items-center justify-between font-mono text-[9px] tracking-[.08em] text-[#b8bdc3]">
                <span>{{ t('admin.login.password') }}</span>
                <span class="text-[#4e555f]">[••]</span>
              </span>
              <span class="relative block">
                <input
                  v-model="password"
                  aria-label="Administrator password"
                  autocomplete="current-password"
                  class="h-10 w-full rounded border bg-[#07090c] px-3 pr-10 text-[12px] text-white outline-none transition-colors placeholder:text-[#4e555e] focus:border-[#4be4c4]"
                  :class="errorMessage ? 'border-[#84434a]' : 'border-[#252a31]'"
                  name="password"
                  placeholder="••••••••••"
                  required
                  :type="showPassword ? 'text' : 'password'"
                >
                <button
                  :aria-label="showPassword ? t('admin.login.hidePassword') : t('admin.login.showPassword')"
                  class="absolute inset-y-0 right-0 grid w-10 place-items-center text-[#737b85] hover:text-white"
                  type="button"
                  @click="showPassword = !showPassword"
                >
                  <AdminIcon name="eye" :size="14" />
                </button>
              </span>
            </label>

            <p
              v-if="errorMessage"
              class="flex items-center gap-2 font-mono text-[9px] text-[#f06f77]"
              role="alert"
            >
              <span aria-hidden="true">!</span>
              {{ errorMessage }}
            </p>

            <div class="flex items-center justify-between gap-4 text-[10px] text-[#8c939c]">
              <span class="inline-flex items-center gap-2">
                <span class="grid size-3.5 place-items-center rounded border border-[#343a43] text-[#4be4c4]">
                  <AdminIcon name="check" :size="9" />
                </span>
                {{ t('admin.login.secureSession') }}
              </span>
              <span class="font-mono text-[8px] text-[#505761]">JWT / COOKIE</span>
            </div>

            <button
              :disabled="status === 'submitting'"
              class="mt-1 flex h-10 items-center justify-center rounded bg-[#f4f5f5] text-[12px] font-semibold text-[#080a0d] transition-colors hover:bg-white disabled:cursor-wait disabled:opacity-70"
              type="submit"
            >
              {{ status === 'submitting' ? t('admin.login.submitting') : t('admin.login.submit') }}
            </button>
          </form>

          <NuxtLink
            class="mt-4 flex items-center justify-center gap-2 text-[10px] text-[#7c848e] hover:text-white"
            to="/"
          >
            <AdminIcon name="chevron-left" :size="12" />
            {{ t('admin.login.backToSite') }} esonji.cn
          </NuxtLink>

          <div class="mt-8 flex justify-center">
            <span class="rounded-full border border-[#2a3038] px-4 py-1.5 font-mono text-[8px] tracking-[.12em] text-[#808791]">
              {{ t('admin.login.status') }}
            </span>
          </div>
        </div>
      </div>

      <div class="mt-5 text-center font-mono text-[8px] leading-5 tracking-[.08em] text-[#4d545e]">
        <p>V2.4.0 · ESON@DEVICE · © 2026 ESON</p>
        <p class="text-[#325f59]">CRAFTED WITH PRECISION FOR MODERN CREATORS.</p>
      </div>
    </section>
  </main>
</template>
