import type { Request, Response } from 'express'
import { describe, expect, it, vi } from 'vitest'
import { REFRESH_COOKIE_PATH, clearRefreshCookie, readCookie, setRefreshCookie } from './cookies.js'

function requestWithCookie(cookie?: string): Request {
  return { headers: cookie === undefined ? {} : { cookie } } as Request
}

describe('readCookie', () => {
  it('reads a cookie value including "=" characters', () => {
    expect(readCookie(requestWithCookie('other=1; refresh_token=abc%3Ddef; x=2'), 'refresh_token')).toBe('abc=def')
  })

  it('returns null when the cookie is absent', () => {
    expect(readCookie(requestWithCookie('other=1'), 'refresh_token')).toBeNull()
    expect(readCookie(requestWithCookie(), 'refresh_token')).toBeNull()
  })

  it('returns null for malformed percent-encoding instead of throwing', () => {
    expect(readCookie(requestWithCookie('refresh_token=%E0%A4%A'), 'refresh_token')).toBeNull()
  })
})

describe('refresh cookie attributes', () => {
  it('scopes the cookie to the auth path with HttpOnly and SameSite=Strict', () => {
    const response = { cookie: vi.fn() } as unknown as Response

    setRefreshCookie(response, 'token-value', { secure: true, maxAgeMs: 60_000 })

    expect(response.cookie).toHaveBeenCalledWith('refresh_token', 'token-value', {
      httpOnly: true,
      sameSite: 'strict',
      secure: true,
      path: REFRESH_COOKIE_PATH,
      maxAge: 60_000,
    })
  })

  it('clears the cookie with the same path', () => {
    const response = { clearCookie: vi.fn() } as unknown as Response

    clearRefreshCookie(response)

    expect(response.clearCookie).toHaveBeenCalledWith('refresh_token', { path: REFRESH_COOKIE_PATH })
  })
})
