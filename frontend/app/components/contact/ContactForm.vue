<script setup lang="ts">
import type {
  ContactFieldConfig,
  ContactFieldErrors,
  ContactFieldId,
  ContactFormStatus,
  ContactFormValues,
} from '~/types/contact'
import {
  createEmptyContactForm,
  hasContactErrors,
  validateContactForm,
} from '~/utils/contact'
import { useContactService } from '~/services/contact.service'
import { ApiRequestError } from '~/services/api'

const { fields, submitLabel, integrationNote, initialSubject = '' } = defineProps<{
  fields: ContactFieldConfig[]
  submitLabel: string
  integrationNote: string
  initialSubject?: string
}>()

const { t } = useI18n()
const formId = useId()
const contact = useContactService()

const values = reactive<ContactFormValues>(createEmptyContactForm())
const errors = ref<ContactFieldErrors>({})
const status = ref<ContactFormStatus>('idle')
const submitError = ref<string | null>(null)

watch(
  () => initialSubject,
  (subject) => {
    if (subject && status.value === 'idle') values.subject = subject
  },
  { immediate: true },
)

const fieldId = (id: ContactFieldId) => `${formId}-${id}`
const errorId = (id: ContactFieldId) => `${formId}-${id}-error`
const isSubmitting = computed(() => status.value === 'submitting')

async function handleSubmit() {
  const validation = validateContactForm(values, fields)
  errors.value = validation

  if (hasContactErrors(validation)) {
    status.value = 'invalid'
    await nextTick()

    if (import.meta.client) {
      const firstInvalid = fields.find((field) => validation[field.id])
      if (firstInvalid) document.getElementById(fieldId(firstInvalid.id))?.focus()
    }

    return
  }

  status.value = 'submitting'
  submitError.value = null

  try {
    await contact.submit({
      name: values.name.trim(),
      email: values.email.trim(),
      subject: values.subject.trim(),
      message: values.message.trim(),
    })

    status.value = 'success'
    Object.assign(values, createEmptyContactForm())
  } catch (error) {
    status.value = 'error'
    submitError.value = error instanceof ApiRequestError ? error.code : 'INTERNAL_ERROR'
  }
}
</script>

<template>
  <form :aria-busy="isSubmitting ? 'true' : undefined" class="flex flex-col gap-8" novalidate @submit.prevent="handleSubmit">
    <div class="grid gap-6 md:grid-cols-2">
      <div
        v-for="field in fields"
        :key="field.id"
        :class="['flex flex-col gap-2', field.type === 'textarea' && 'md:col-span-2']"
      >
        <label :for="fieldId(field.id)" class="font-aurora-mono text-[11px] uppercase tracking-wider text-mist">
          {{ t(`contact.form.fields.${field.id}`) }}
          <span aria-hidden="true" class="text-aurora-teal">*</span>
        </label>

        <textarea
          v-if="field.type === 'textarea'"
          :id="fieldId(field.id)"
          v-model="values[field.id]"
          :aria-describedby="errors[field.id] ? errorId(field.id) : undefined"
          :aria-invalid="errors[field.id] ? 'true' : undefined"
          :autocomplete="field.autocomplete"
          :maxlength="field.maxLength"
          :name="field.id"
          :placeholder="t('signal.contact.messagePlaceholder')"
          :required="field.required"
          class="aurora-textarea"
          rows="5"
        />
        <input
          v-else
          :id="fieldId(field.id)"
          v-model="values[field.id]"
          :aria-describedby="errors[field.id] ? errorId(field.id) : undefined"
          :aria-invalid="errors[field.id] ? 'true' : undefined"
          :autocomplete="field.autocomplete"
          :class="'aurora-input'"
          :maxlength="field.maxLength"
          :name="field.id"
          :placeholder="t('contact.form.required')"
          :required="field.required"
          :type="field.type"
        >
        <p v-if="errors[field.id]" :id="errorId(field.id)" class="text-xs text-terminal-red">
          ! {{ t(`contact.errors.${errors[field.id]}`) }}
        </p>
      </div>
    </div>

    <div class="flex flex-col gap-5 border-t border-hairline pt-6">
      <UiButton :disabled="isSubmitting" class="w-fit" size="lg" type="submit">
        {{ isSubmitting ? t('contact.status.submitting') : submitLabel }}
      </UiButton>
      <ContactStatus :error-code="submitError" :integration-note="integrationNote" :status="status" />
    </div>
  </form>
</template>
