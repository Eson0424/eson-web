import { computed, reactive, ref } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useAdminContentList } from '~/composables/useAdminContentList'

// R-12：Admin 通用列表的 401 自动刷新。
// 复用真实的 useAdminContentList（含共享 withFreshToken），只替换 auth / service / useAsyncData。

interface ListItem {
  id: string
  status: string
}

const auth = {
  accessToken: 'expired-token' as string | null,
  restore: vi.fn(async () => {
    auth.accessToken = 'fresh-token'
    return true
  }),
}

const service = {
  list: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
}

let asyncData: {
  data: ReturnType<typeof ref>
  status: ReturnType<typeof ref>
  error: ReturnType<typeof ref>
  run: () => Promise<void>
}

function unauthorized() {
  return Object.assign(new Error('Unauthorized'), { statusCode: 401 })
}

function page(items: ListItem[]) {
  return { items, meta: { page: 1, pageSize: 20, total: items.length, totalPages: 1 } }
}

function stubGlobals() {
  vi.stubGlobal('reactive', reactive)
  vi.stubGlobal('ref', ref)
  vi.stubGlobal('computed', computed)
  vi.stubGlobal('useAuthStore', () => auth)
  vi.stubGlobal('createError', (options: { statusCode: number; statusMessage: string }) =>
    Object.assign(new Error(options.statusMessage), options),
  )
  vi.stubGlobal('useAsyncData', (_key: string, handler: () => Promise<unknown>) => {
    const data = ref<unknown>(null)
    const status = ref<string>('idle')
    const error = ref<unknown>(null)
    const run = async () => {
      status.value = 'pending'
      try {
        data.value = await handler()
        status.value = 'success'
        error.value = null
      } catch (requestError) {
        error.value = requestError
        status.value = 'error'
      }
    }

    asyncData = { data, status, error, run }

    return { data, status, error, refresh: run }
  })
}

function createList() {
  return useAdminContentList<ListItem, ListItem>({
    key: 'admin-test-list',
    resource: service as never,
    filters: { status: false, featured: false },
    sendSort: false,
  })
}

beforeEach(() => {
  auth.accessToken = 'expired-token'
  auth.restore.mockReset()
  auth.restore.mockImplementation(async () => {
    auth.accessToken = 'fresh-token'
    return true
  })
  service.list.mockReset()
  service.update.mockReset()
  service.remove.mockReset()
  stubGlobals()
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('useAdminContentList 401 refresh', () => {
  it('restores the session and replays the list request once with the fresh token', async () => {
    service.list
      .mockRejectedValueOnce(unauthorized())
      .mockResolvedValueOnce(page([{ id: 'a', status: 'PUBLISHED' }]))

    const list = createList()

    await asyncData.run()

    expect(auth.restore).toHaveBeenCalledTimes(1)
    expect(service.list).toHaveBeenCalledTimes(2)
    expect(service.list).toHaveBeenNthCalledWith(1, 'expired-token', { page: 1, pageSize: 20 })
    expect(service.list).toHaveBeenNthCalledWith(2, 'fresh-token', { page: 1, pageSize: 20 })
    expect(list.status.value).toBe('success')
    expect(list.items.value).toHaveLength(1)
  })

  it('surfaces the error and replays only once when the replay also returns 401', async () => {
    service.list.mockRejectedValue(unauthorized())

    const list = createList()

    await asyncData.run()

    expect(auth.restore).toHaveBeenCalledTimes(1)
    expect(service.list).toHaveBeenCalledTimes(2)
    expect(list.status.value).toBe('error')
    expect((asyncData.error.value as { statusCode?: number }).statusCode).toBe(401)
  })

  it('rethrows the original 401 without replaying when restore fails', async () => {
    auth.restore.mockImplementation(async () => {
      auth.accessToken = null
      return false
    })
    service.list.mockRejectedValue(unauthorized())

    const list = createList()

    await asyncData.run()

    expect(auth.restore).toHaveBeenCalledTimes(1)
    expect(service.list).toHaveBeenCalledTimes(1)
    expect(list.status.value).toBe('error')
  })

  it('treats a rejected restore as a failed refresh', async () => {
    auth.restore.mockRejectedValue(new Error('network down'))
    service.list.mockRejectedValue(unauthorized())

    const list = createList()

    await asyncData.run()

    expect(service.list).toHaveBeenCalledTimes(1)
    expect(list.status.value).toBe('error')
  })

  it('triggers a single refresh when two requests expire at the same time', async () => {
    let releaseRefresh: (value: boolean) => void = () => {}

    auth.restore.mockImplementation(
      () =>
        new Promise<boolean>((resolve) => {
          releaseRefresh = (value) => {
            auth.accessToken = 'fresh-token'
            resolve(value)
          }
        }),
    )
    service.list
      .mockRejectedValueOnce(unauthorized())
      .mockRejectedValueOnce(unauthorized())
      .mockResolvedValue(page([{ id: 'a', status: 'PUBLISHED' }]))

    const list = createList()

    const first = asyncData.run()
    const second = asyncData.run()

    // 排空微任务队列：两次请求都已 401 并进入刷新等待，但只允许发出一次 restore。
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(auth.restore).toHaveBeenCalledTimes(1)

    releaseRefresh(true)
    await Promise.all([first, second])

    expect(auth.restore).toHaveBeenCalledTimes(1)
    expect(service.list).toHaveBeenCalledTimes(4)
    expect(service.list).toHaveBeenNthCalledWith(3, 'fresh-token', { page: 1, pageSize: 20 })
    expect(service.list).toHaveBeenNthCalledWith(4, 'fresh-token', { page: 1, pageSize: 20 })
    expect(list.items.value).toHaveLength(1)
  })

  it('does not refresh on non-401 failures', async () => {
    service.list.mockRejectedValue(Object.assign(new Error('Server error'), { statusCode: 500 }))

    const list = createList()

    await asyncData.run()

    expect(auth.restore).not.toHaveBeenCalled()
    expect(service.list).toHaveBeenCalledTimes(1)
    expect(list.status.value).toBe('error')
  })

  it('keeps the 401 guard when there is no access token', async () => {
    auth.accessToken = null

    const list = createList()

    await asyncData.run()

    expect(service.list).not.toHaveBeenCalled()
    expect(auth.restore).not.toHaveBeenCalled()
    expect((asyncData.error.value as { statusCode?: number }).statusCode).toBe(401)
    expect(list.items.value).toEqual([])
  })
})

describe('useAdminContentList mutations', () => {
  it('replays an update once after a 401 and refreshes the list', async () => {
    service.update
      .mockRejectedValueOnce(unauthorized())
      .mockResolvedValueOnce({ id: 'a', status: 'PUBLISHED' })
    service.list.mockResolvedValue(page([{ id: 'a', status: 'PUBLISHED' }]))

    const list = createList()

    const updated = await list.updateItem('a', { title: 'next' })

    expect(updated).toEqual({ id: 'a', status: 'PUBLISHED' })
    expect(auth.restore).toHaveBeenCalledTimes(1)
    expect(service.update).toHaveBeenNthCalledWith(1, 'expired-token', 'a', { title: 'next' })
    expect(service.update).toHaveBeenNthCalledWith(2, 'fresh-token', 'a', { title: 'next' })
    expect(service.list).toHaveBeenCalledTimes(1)
  })

  it('replays a delete once after a 401', async () => {
    service.remove
      .mockRejectedValueOnce(unauthorized())
      .mockResolvedValueOnce({ id: 'a', deleted: true })
    service.list.mockResolvedValue(page([]))

    const list = createList()

    await list.removeItem('a')

    expect(auth.restore).toHaveBeenCalledTimes(1)
    expect(service.remove).toHaveBeenNthCalledWith(1, 'expired-token', 'a')
    expect(service.remove).toHaveBeenNthCalledWith(2, 'fresh-token', 'a')
  })

  it('still reports 405 for resources without delete support', async () => {
    const list = useAdminContentList<ListItem, ListItem>({
      key: 'admin-readonly-list',
      resource: { list: service.list } as never,
      filters: { status: false, featured: false },
      sendSort: false,
    })

    await expect(list.removeItem('a')).rejects.toMatchObject({ statusCode: 405 })
    expect(service.remove).not.toHaveBeenCalled()
  })
})
