import type { Request, Response } from 'express'

/** 极简 Cookie 读写：避免为读取 refresh token 引入 cookie-parser 依赖 */
export function readCookie(request: Request, name: string): string | null {
  const header = request.headers.cookie

  if (!header) {
    return null
  }

  for (const part of header.split(';')) {
    const [key, ...rest] = part.trim().split('=')

    if (key === name) {
      try {
        return decodeURIComponent(rest.join('='))
      } catch {
        // 非法百分号编码按未提供 Cookie 处理，避免未认证请求触发 500
        return null
      }
    }
  }

  return null
}

export interface RefreshCookieOptions {
  secure: boolean
  maxAgeMs: number
}

/** Refresh Token 只通过 HttpOnly Cookie 传输（AGENTS §24、API §4） */
export const REFRESH_COOKIE_PATH = '/api/v1/auth'

export function setRefreshCookie(response: Response, token: string, options: RefreshCookieOptions) {
  response.cookie('refresh_token', token, {
    httpOnly: true,
    // Admin 为 CSR 且生产为同域部署；刷新请求来自同站脚本（XHR），Strict 不影响刷新/登出。
    sameSite: 'strict',
    secure: options.secure,
    // 仅限 auth 命名空间，避免被其它 API 路径与前端 SSR 请求无谓携带。
    path: REFRESH_COOKIE_PATH,
    maxAge: options.maxAgeMs,
  })
}

export function clearRefreshCookie(response: Response) {
  response.clearCookie('refresh_token', { path: REFRESH_COOKIE_PATH })
}
