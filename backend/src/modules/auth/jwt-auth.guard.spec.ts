import { ExecutionContext } from '@nestjs/common'
import type { JwtService } from '@nestjs/jwt'
import { describe, expect, it, vi } from 'vitest'
import type { UsersService } from '../users/users.service.js'
import { JwtAuthGuard, type RequestWithUser } from './jwt-auth.guard.js'

function createContext(token = 'signed-token'): { context: ExecutionContext; request: RequestWithUser } {
  const request: RequestWithUser = { headers: { authorization: `Bearer ${token}` } } as RequestWithUser
  const context = {
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext

  return { context, request }
}

function createGuard(payload: unknown, user: { id: string; email: string; role: string; isActive: boolean } | null) {
  const jwt = { verifyAsync: vi.fn().mockResolvedValue(payload) } as unknown as JwtService
  const users = { findById: vi.fn().mockResolvedValue(user) } as unknown as UsersService

  return { guard: new JwtAuthGuard(jwt, users), jwt, users }
}

describe('JwtAuthGuard', () => {
  it('accepts an active admin whose token role matches the database role', async () => {
    const { guard } = createGuard(
      { sub: 'user-1', role: 'ADMIN' },
      { id: 'user-1', email: 'admin@example.com', role: 'ADMIN', isActive: true },
    )
    const { context, request } = createContext()

    await expect(guard.canActivate(context)).resolves.toBe(true)
    expect(request.user).toEqual({ id: 'user-1', email: 'admin@example.com', role: 'ADMIN' })
  })

  it('rejects tokens without a role claim instead of defaulting to ADMIN', async () => {
    const { guard } = createGuard(
      { sub: 'user-1' },
      { id: 'user-1', email: 'admin@example.com', role: 'ADMIN', isActive: true },
    )

    await expect(guard.canActivate(createContext().context)).rejects.toMatchObject({
      code: 'UNAUTHORIZED',
      status: 401,
    })
  })

  it('rejects tokens whose role no longer matches the database user', async () => {
    const { guard } = createGuard(
      { sub: 'user-1', role: 'ADMIN' },
      { id: 'user-1', email: 'admin@example.com', role: 'AUTHOR', isActive: true },
    )

    await expect(guard.canActivate(createContext().context)).rejects.toMatchObject({
      code: 'UNAUTHORIZED',
      status: 401,
    })
  })

  it('rejects tokens for deactivated or missing users', async () => {
    const { guard } = createGuard(
      { sub: 'user-1', role: 'ADMIN' },
      { id: 'user-1', email: 'admin@example.com', role: 'ADMIN', isActive: false },
    )

    await expect(guard.canActivate(createContext().context)).rejects.toMatchObject({
      code: 'UNAUTHORIZED',
      status: 401,
    })
  })
})
