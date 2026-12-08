export type PublicSettings = Record<string, unknown>

/** Public settings endpoint; no Admin write endpoint exists in the current API. */
export function useSettingsService() {
  const config = useRuntimeConfig()

  async function getPublic(): Promise<PublicSettings> {
    const response = await $fetch<{ success: true; data: PublicSettings }>('/settings/public', {
      baseURL: config.public.apiBase,
      timeout: 10_000,
    })

    return response.data
  }

  return { getPublic }
}
