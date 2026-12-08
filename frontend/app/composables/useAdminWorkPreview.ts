import type { AdminWorkDetail } from '~/services/admin-work.service'

/** Read-only project preview for the Admin management drawer. */
export function useAdminWorkPreview() {
  const auth = useAuthStore()
  const service = useAdminWorkService()
  const detail = ref<AdminWorkDetail | null>(null)
  const status = ref<'idle' | 'pending' | 'success' | 'error'>('idle')

  async function load(id: string) {
    status.value = 'pending'
    detail.value = null

    const token = auth.accessToken

    if (!token) {
      status.value = 'error'
      return
    }

    try {
      detail.value = await service.detail(token, id)
      status.value = 'success'
    } catch {
      status.value = 'error'
    }
  }

  function clear() {
    detail.value = null
    status.value = 'idle'
  }

  return { detail, status, load, clear }
}
