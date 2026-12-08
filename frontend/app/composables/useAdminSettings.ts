import type { PublicSettings } from '~/services/settings.service'

export function useAdminSettings() {
  const service = useSettingsService()
  const settings = ref<PublicSettings>({})
  const status = ref<'idle' | 'pending' | 'success' | 'error'>('idle')

  async function load() {
    status.value = 'pending'

    try {
      settings.value = await service.getPublic()
      status.value = 'success'
    } catch {
      status.value = 'error'
    }
  }

  const fields = computed(() => [
    { key: 'site.title', labelKey: 'admin.settings.fields.siteTitle' },
    { key: 'site.description', labelKey: 'admin.settings.fields.siteDescription' },
    { key: 'site.email', labelKey: 'admin.settings.fields.siteEmail' },
    { key: 'site.location', labelKey: 'admin.settings.fields.location' },
    { key: 'site.defaultLocale', labelKey: 'admin.settings.fields.defaultLocale' },
    { key: 'site.available', labelKey: 'admin.settings.fields.availability' },
  ].map((field) => ({
    ...field,
    value: settings.value[field.key],
  })))

  return { settings, fields, status, load }
}
